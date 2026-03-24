import { Global, Module } from "@nestjs/common";
import {
  makeCounterProvider,
  makeGaugeProvider,
  makeHistogramProvider,
  PrometheusModule
} from "@willsoto/nestjs-prometheus";
import { APP_INTERCEPTOR } from "@nestjs/core";
import { HttpMetricsInterceptor } from "./http-metrics.interceptor";

@Global()
@Module({
  imports: [PrometheusModule.register({
    path: "/metrics",
    defaultMetrics: {
      enabled: true,
    }
  })],
  providers: [
    makeHistogramProvider({
      name: "grpc_request_duration_seconds",
      help: "GRPC request latency",
      labelNames: ["service", "method"],
    }),
    makeCounterProvider({
      name: "grpc_requests_total",
      help: "Total gRPC requests",
      labelNames: ["service", "method", "status"]
    }),
    makeGaugeProvider({
      name: "grpc_request_in_flight",
      help: "Total gRPC requests in flight",
    }),
    {
      provide: APP_INTERCEPTOR,
      useClass: HttpMetricsInterceptor
    }
  ]
})
export class MetricsModule {
}