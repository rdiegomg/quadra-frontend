import {
  AfterViewInit,
  Component,
  ElementRef,
  OnDestroy,
  ViewChild,
  computed,
  effect,
  inject,
  signal,
} from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';
import cytoscape, { Core, NodeSingular, StylesheetJson } from 'cytoscape';
import { forkJoin } from 'rxjs';
import { ApiService } from '../../core/api.service';
import { MoneyPipe } from '../../core/format';
import { TranslatePipe } from '../../core/i18n';
import { ThemeService } from '../../core/theme.service';
import { Cycle, NetworkGraph } from '../../core/models';

interface NodeDetail {
  name: string;
  nit: string;
  sector: string | null;
  receivable: number;
  payable: number;
}

@Component({
  selector: 'app-network',
  imports: [
    MatButtonModule,
    MatFormFieldModule,
    MatIconModule,
    MatSelectModule,
    MoneyPipe,
    TranslatePipe,
  ],
  templateUrl: './network.component.html',
  styleUrl: './network.component.css',
})
export class NetworkComponent implements AfterViewInit, OnDestroy {
  private readonly api = inject(ApiService);
  private readonly theme = inject(ThemeService);

  @ViewChild('graphCanvas') private graphCanvas!: ElementRef<HTMLDivElement>;

  private cy: Core | null = null;
  private readonly viewReady = signal(false);
  private readonly graph = signal<NetworkGraph | null>(null);

  readonly loading = signal(true);
  readonly loadError = signal(false);
  readonly cycles = signal<Cycle[]>([]);
  readonly onlyCycles = signal(false);
  readonly selectedCycleIndex = signal<number | null>(null);
  readonly selectedNode = signal<NodeDetail | null>(null);
  readonly companyFilterId = signal<string | null>(null);

  readonly companyOptions = computed(() =>
    (this.graph()?.nodes ?? [])
      .map((n) => ({ id: n.data.id, name: n.data.label }))
      .sort((a, b) => a.name.localeCompare(b.name)),
  );

  readonly filteredCycles = computed(() => {
    const id = this.companyFilterId();
    return this.cycles()
      .map((cycle, index) => ({ cycle, index }))
      .filter(({ cycle }) => !id || cycle.company_ids.map(String).includes(id));
  });

  constructor() {
    forkJoin({
      graph: this.api.getNetworkGraph(),
      cycles: this.api.getCycles(),
    }).subscribe({
      next: ({ graph, cycles }) => {
        this.graph.set(graph);
        this.cycles.set(cycles);
        this.loading.set(false);
      },
      error: () => this.loadError.set(true),
    });

    effect(() => {
      const g = this.graph();
      if (g && this.viewReady()) this.renderGraph(g);
    });
    effect(() => {
      const dark = this.theme.isDark();
      this.cy?.style(this.stylesheet(dark));
    });
  }

  ngAfterViewInit(): void {
    this.viewReady.set(true);
  }

  ngOnDestroy(): void {
    this.cy?.destroy();
  }

  fit(): void {
    this.cy?.fit(undefined, 40);
  }

  relayout(): void {
    this.cy?.layout(this.layoutOptions(true)).run();
  }

  toggleOnlyCycles(): void {
    if (!this.cy) return;
    const only = !this.onlyCycles();
    this.onlyCycles.set(only);
    const cycleEdgeIds = new Set(
      this.cycles().flatMap((c) => c.edges.map((e) => `${e.debtor_id}-${e.creditor_id}`)),
    );
    this.cy.batch(() => {
      this.cy!.nodes().forEach((n) => {
        n.style('display', only && !n.data('in_cycle') ? 'none' : 'element');
      });
      this.cy!.edges().forEach((e) => {
        e.style('display', only && !cycleEdgeIds.has(e.id()) ? 'none' : 'element');
      });
    });
    this.cy.fit(undefined, 40);
  }

  selectCycle(index: number): void {
    if (!this.cy) return;
    if (this.selectedCycleIndex() === index) {
      this.clearHighlight();
      return;
    }
    this.selectedCycleIndex.set(index);
    const cycle = this.cycles()[index];
    const nodeIds = new Set(cycle.company_ids.map(String));
    const edgeIds = new Set(cycle.edges.map((e) => `${e.debtor_id}-${e.creditor_id}`));
    this.cy.elements().removeClass('hl faded');
    this.cy.nodes().forEach((n) => {
      n.addClass(nodeIds.has(n.id()) ? 'hl' : 'faded');
    });
    this.cy.edges().forEach((e) => {
      e.addClass(edgeIds.has(e.id()) ? 'hl' : 'faded');
    });
  }

  clearHighlight(): void {
    this.selectedCycleIndex.set(null);
    this.cy?.elements().removeClass('hl faded');
    const id = this.companyFilterId();
    if (id !== null && this.cy) {
      const node = this.cy.getElementById(id);
      if (node.nonempty()) {
        this.cy.elements().difference(node.closedNeighborhood()).addClass('faded');
        node.addClass('hl');
      }
    }
  }

  selectCompany(id: string | null): void {
    this.companyFilterId.set(id);
    this.selectedCycleIndex.set(null);
    if (!this.cy) return;
    this.cy.elements().removeClass('hl faded');
    if (id === null) {
      this.cy.fit(undefined, 40);
      return;
    }
    const node = this.cy.getElementById(id);
    if (node.empty()) return;
    const hood = node.closedNeighborhood();
    this.cy.elements().difference(hood).addClass('faded');
    node.addClass('hl');
    this.cy.animate({ fit: { eles: hood, padding: 80 } });
  }

  closeNodeDetail(): void {
    this.selectedNode.set(null);
  }

  private renderGraph(graph: NetworkGraph): void {
    const elements = [
      ...graph.nodes.map((n) => ({
        data: n.data,
        classes: n.data.in_cycle ? 'in-cycle' : '',
      })),
      ...graph.edges.map((e) => ({
        data: { ...e.data, balance: Number(e.data.balance) },
      })),
    ];

    this.cy = cytoscape({
      container: this.graphCanvas.nativeElement,
      elements,
      style: this.stylesheet(this.theme.isDark()),
      layout: this.layoutOptions(false),
      wheelSensitivity: 0.15,
      minZoom: 0.1,
      maxZoom: 3,
    });

    this.cy.on('mouseover', 'node', (evt) => evt.target.addClass('named'));
    this.cy.on('mouseout', 'node', (evt) => evt.target.removeClass('named'));
    this.cy.on('tap', 'node', (evt) => {
      const node = evt.target as NodeSingular;
      let receivable = 0;
      let payable = 0;
      node.incomers('edge').forEach((e) => {
        receivable += Number(e.data('balance'));
      });
      node.outgoers('edge').forEach((e) => {
        payable += Number(e.data('balance'));
      });
      this.selectedNode.set({
        name: node.data('label'),
        nit: node.data('nit'),
        sector: node.data('sector'),
        receivable,
        payable,
      });
    });
    this.cy.on('tap', (evt) => {
      if (evt.target === this.cy) this.selectedNode.set(null);
    });
  }

  private layoutOptions(animate: boolean) {
    return {
      name: 'cose',
      animate,
      animationDuration: 600,
      nodeRepulsion: () => 16000,
      idealEdgeLength: () => 110,
      componentSpacing: 70,
      padding: 30,
    } as cytoscape.LayoutOptions;
  }

  private stylesheet(dark: boolean): StylesheetJson {
    // Cytoscape dibuja en canvas y no lee variables CSS: son los valores de styles.css.
    const textColor = dark ? '#f6f5f4' : '#17181c';
    const labelBg = dark ? 'rgba(34,35,41,0.8)' : 'rgba(255,255,255,0.8)';
    const edgeColor = dark ? '#4a4d56' : '#d0ccc9';
    const orange = dark ? '#d58d67' : '#a95a39';
    const orangeSoft = dark ? '#b26a48' : '#d58d67';
    // Las empresas con más vínculos se ven más grandes.
    const size = (n: NodeSingular) => 13 + 2 * Math.min(n.degree(false), 8);
    return [
      {
        selector: 'node',
        style: {
          'background-color': '#8b8784',
          label: 'data(label)',
          'font-family': 'Mona Sans Variable, sans-serif',
          // Con la red entera a la vista los nombres se pisan: aparecen al acercar, al resaltar o al señalar.
          'font-size': 11,
          'min-zoomed-font-size': 20,
          color: textColor,
          'text-valign': 'bottom',
          'text-margin-y': 4,
          'text-wrap': 'ellipsis',
          'text-max-width': '120px',
          'text-background-color': labelBg,
          'text-background-opacity': 1,
          'text-background-padding': '2px',
          'text-background-shape': 'roundrectangle',
          width: size,
          height: size,
        },
      },
      {
        selector: 'node.in-cycle',
        style: { 'background-color': orangeSoft },
      },
      {
        selector: 'node.named',
        style: {
          'font-size': 15,
          'min-zoomed-font-size': 0,
          'text-opacity': 1,
          'text-max-width': '240px',
          'z-index': 30,
        },
      },
      {
        selector: 'node.hl',
        style: {
          'background-color': orange,
          width: 26,
          height: 26,
          opacity: 1,
          'text-opacity': 1,
          'font-size': 15,
          'min-zoomed-font-size': 0,
          'z-index': 20,
        },
      },
      {
        selector: 'edge',
        style: {
          width: 'mapData(balance, 0, 150000, 1, 6)',
          'line-color': edgeColor,
          'target-arrow-color': edgeColor,
          'target-arrow-shape': 'triangle',
          'arrow-scale': 0.8,
          'curve-style': 'bezier',
          opacity: 0.75,
        },
      },
      {
        selector: '.faded',
        style: { opacity: 0.12, 'text-opacity': 0 },
      },
      {
        selector: 'edge.hl',
        style: {
          'line-color': orange,
          'target-arrow-color': orange,
          'arrow-scale': 1.2,
          opacity: 1,
          'z-index': 10,
        },
      },
    ];
  }
}
