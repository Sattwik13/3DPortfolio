import {
  DimensionalField,
  type NeuformIsolatedEffectProps,
} from "../neuform-isolated/NeuformIsolatedEffects";

export const STRUCTURE_FLOW_VARIANTS = ["dimensional-field"] as const;
export type StructureFlowVariant = (typeof STRUCTURE_FLOW_VARIANTS)[number];

export type StructureFlowCollectionProps = NeuformIsolatedEffectProps & {
  variant?: StructureFlowVariant;
};

export function StructureFlowCollection({
  variant = "dimensional-field",
  ...props
}: StructureFlowCollectionProps) {
  if (variant === "dimensional-field") {
    return <DimensionalField {...props} />;
  }
  return <DimensionalField {...props} />;
}
