import { Module } from "@nestjs/common";
import { MetricsModule } from "@/observability/metrics/metrics.module";

@Module({
  imports: [MetricsModule]
})
export class ObservabilityModule {

}