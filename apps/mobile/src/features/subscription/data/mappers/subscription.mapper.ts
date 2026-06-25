import type { PlanDto } from '../dto/subscription.dto';
import type { Plan } from '../../domain/entities/plan';

export const toPlan = (d: PlanDto): Plan => ({
  id: d.id,
  name: d.name,
  priceLabel: d.price_label,
  period: d.period,
  features: d.features.map((f) => ({ label: f.label, included: f.included })),
  highlighted: d.highlighted,
});
