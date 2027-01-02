import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  signal,
} from '@angular/core';
import { I18nService } from '@app/i18n.service';
import { Icon } from '@shared/icon/icon';
import { catalogue, categories, platforms, pricing, type Product } from '@froment/l10n';
import { ActivatedRoute, Router } from '@angular/router';

function normalize(text: string) {
  return text.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '');
}

@Component({
  selector: 'app-home',
  imports: [Icon],
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomeComponent {
  protected readonly i18n = inject(I18nService);
  protected readonly categories = categories.map((id) => ({
    id,
    label: `home.category.${id}` as const,
  }));
  protected readonly platforms = platforms;
  protected readonly filtersOpen = signal(false);
  protected readonly filterCount = computed(
    () => [this.category(), this.platform(), this.price()].filter(Boolean).length,
  );
  protected readonly priceOptions = pricing.map((id) => ({
    id,
    label: `home.pricing.${id}` as const,
  }));
  private readonly router = inject(Router);
  private readonly params = inject(ActivatedRoute).snapshot.queryParamMap;
  protected readonly query = signal(this.params.get('q') ?? '');
  protected readonly price = signal<string>(
    pricing.find((id) => id === this.params.get('price')) ?? '',
  );
  protected readonly category = signal<string>(
    categories.find((id) => id === this.params.get('category')) ?? '',
  );
  protected readonly platform = signal<string>(
    platforms.find((os) => os.toLowerCase() === this.params.get('platform')?.toLowerCase()) ?? '',
  );
  protected readonly enlarged = signal<Product | null>(null);

  constructor() {
    afterNextRender(() => {
      const position = Number(history.state?.catalogueY);
      if (Number.isFinite(position) && position > 0) window.scrollTo(0, position);
    });
  }

  protected rememberPosition(): void {
    history.replaceState({ ...history.state, catalogueY: window.scrollY }, '');
  }

  protected closeBackdrop(event: MouseEvent, viewer: HTMLDialogElement): void {
    if (event.target === viewer) viewer.close();
  }

  protected updateUrl(): void {
    void this.router.navigate([], {
      queryParams: {
        q: this.query() || null,
        price: this.price() || null,
        category: this.category() || null,
        platform: this.platform().toLowerCase() || null,
      },
      queryParamsHandling: 'merge',
      replaceUrl: true,
      scroll: 'manual',
    });
  }

  protected readonly prices = computed(() => {
    const format = new Intl.NumberFormat(this.i18n.language(), {
      style: 'currency',
      currency: 'EUR',
      maximumFractionDigits: 0,
    });
    return new Map(
      catalogue.map((product) => {
        if (product.pricing === 'trial')
          return [product.id, this.i18n.t('home.pricing.trial')] as const;
        if (!product.euros) return [product.id, this.i18n.t('home.free')] as const;
        const price = format.format(product.euros);
        if (product.id === 'wren')
          return [product.id, this.i18n.tf('home.beta', { price })] as const;
        if (product.id === 'tower')
          return [product.id, this.i18n.tf('home.supporter', { price })] as const;
        return [product.id, price] as const;
      }),
    );
  });
  protected readonly filtered = computed(() =>
    Boolean(this.query() || this.category() || this.platform() || this.price()),
  );

  private readonly index = computed(() =>
    catalogue.map((product) => ({
      product,
      text: normalize(
        [product.name, this.i18n.t(product.description), this.i18n.t(product.categoryLabel)].join(
          ' ',
        ),
      ),
    })),
  );

  protected readonly products = computed(() => {
    if (!this.filtered()) return catalogue;
    const terms = normalize(this.query()).trim().split(/\s+/);
    const category = this.category();
    const platform = this.platform();
    const price = this.price();
    return this.index()
      .filter(
        ({ product, text }) =>
          (!category || product.category === category) &&
          (!price || product.pricing === price || (price === 'trial' && product.trial)) &&
          (!platform || product.platforms.some((value) => value === platform)) &&
          terms.every((term) => text.includes(term)),
      )
      .map(({ product }) => product);
  });

  protected readonly resultCount = computed(() => {
    const count = this.products().length;
    if (!count) return this.i18n.t('home.noResults');
    return this.i18n.tf(count === 1 ? 'home.count.one' : 'home.count.other', { count });
  });

  protected toggleCategory(category: string): void {
    this.category.update((selected) => (selected === category ? '' : category));
    this.updateUrl();
  }

  protected clear(): void {
    this.query.set('');
    this.category.set('');
    this.platform.set('');
    this.price.set('');
    this.updateUrl();
  }
}
