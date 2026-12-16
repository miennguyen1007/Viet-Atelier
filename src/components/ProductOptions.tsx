import type { Locale } from "@/components/LanguageProvider";
import { Swatch } from "@/components/Swatch";
import { selectOption, statusLabels, type Product, type ProductVariant } from "@/lib/products";

type Props = { product: Product; variant: ProductVariant; locale: Locale; onChange: (variant: ProductVariant) => void };

export function ProductOptions({ product, variant, locale, onChange }: Props) {
  return (
    <div className="product-options">
      {product.options.map((group) => {
        // A single value is information, not a choice.
        if (group.values.length === 1) {
          const [value] = group.values;
          return (
            <div className="option-group" key={group.id}>
              <span className="option-label">{group.label[locale]}</span>
              <span className="option-single"><Swatch colors={value.swatch} /> {value.label[locale]}</span>
            </div>
          );
        }
        return (
          <fieldset className="option-group" key={group.id}>
            <legend className="option-label">{group.label[locale]}</legend>
            <div className="option-values">
              {group.values.map((value) => {
                const target = selectOption(product, variant, group.id, value.id);
                const isMade = target.options[group.id] === value.id;
                const note = isMade && target.status !== "available" ? statusLabels[target.status][locale] : "";
                return (
                  <label className="option-value" key={value.id}>
                    <input checked={variant.options[group.id] === value.id} disabled={!isMade} name={group.id} onChange={() => onChange(target)} type="radio" />
                    <span><Swatch colors={value.swatch} /> {value.label[locale]}{note && <small>{note}</small>}</span>
                  </label>
                );
              })}
            </div>
          </fieldset>
        );
      })}
    </div>
  );
}
