import { useI18n } from "vue-i18n";
import { withLocalePath } from "~/composables/useLocalePath";

export type BreadcrumbItemInput = {
  /** Resolved label text */
  label?: string;
  /** i18n key used when label is empty */
  labelKey?: string;
  /** Locale-unprefixed path, e.g. `/products` */
  to?: string;
};

export type BreadcrumbItem = {
  label: string;
  to?: string;
};

/**
 * Build breadcrumb items with Home prepended, locale-aware links,
 * empty labels dropped, and the last crumb without a link.
 */
export const useBreadcrumb = () => {
  const { t, te, locale } = useI18n({ useScope: "global" });

  const resolveLabel = (item: BreadcrumbItemInput) => {
    if (item.label && String(item.label).trim()) {
      return String(item.label).trim();
    }
    if (item.labelKey && te(item.labelKey)) {
      return t(item.labelKey);
    }
    if (item.labelKey) {
      return t(item.labelKey);
    }
    return "";
  };

  const breadcrumbHome = (): BreadcrumbItem => ({
    label: t("Home.home"),
    to: withLocalePath("/", locale.value),
  });

  const buildBreadcrumb = (
    items: BreadcrumbItemInput[] = [],
  ): BreadcrumbItem[] => {
    const mapped = items
      .map((item) => {
        const label = resolveLabel(item);
        if (!label) return null;

        const entry: BreadcrumbItem = { label };
        if (item.to) {
          entry.to = withLocalePath(item.to, locale.value);
        }
        return entry;
      })
      .filter(Boolean) as BreadcrumbItem[];

    const startsWithHome =
      mapped[0]?.to === withLocalePath("/", locale.value) ||
      mapped[0]?.label === t("Home.home");

    const full = startsWithHome ? mapped : [breadcrumbHome(), ...mapped];

    if (!full.length) return [breadcrumbHome()];

    const last = full[full.length - 1];
    if (last?.to) {
      const { to: _to, ...rest } = last;
      full[full.length - 1] = rest;
    }

    return full;
  };

  /**
   * Reactive breadcrumb list from static/dynamic item sources.
   * Pass a computed/getter so labels update when entity names load.
   */
  const usePageBreadcrumb = (
    itemsSource:
      | BreadcrumbItemInput[]
      | (() => BreadcrumbItemInput[])
      | { value: BreadcrumbItemInput[] },
  ) => {
    return computed(() => {
      const raw =
        typeof itemsSource === "function"
          ? itemsSource()
          : Array.isArray(itemsSource)
            ? itemsSource
            : itemsSource?.value || [];
      return buildBreadcrumb(raw);
    });
  };

  return {
    breadcrumbHome,
    buildBreadcrumb,
    usePageBreadcrumb,
  };
};
