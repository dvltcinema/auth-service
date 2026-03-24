import { type CallHandler, type ExecutionContext, Injectable, NestInterceptor } from "@nestjs/common";
import { finalize, Observable } from "rxjs";
import { InjectMetric } from "@willsoto/nestjs-prometheus";
import { Counter, Histogram, Gauge } from "prom-client";
import { Request, Response } from "express";

@Injectable()
export class HttpMetricsInterceptor implements NestInterceptor {
  private readonly SERVICE_NAME: string;

  constructor(@InjectMetric("grpc_requests_total") private readonly counter: Counter<string>,
              @InjectMetric("grpc_request_duration_seconds") private readonly histogram: Histogram<string>,
              @InjectMetric("grpc_request_in_flight") private readonly inFlight: Gauge<string>,) {
    this.SERVICE_NAME = "gateway";
  }

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const req = context.switchToHttp().getRequest<Request>();
    const res = context.switchToHttp().getResponse<Response>();

    const method = req.method;
    const route = req.route.path ?? "unknown";

    this.inFlight.inc({ service: this.SERVICE_NAME });

    const endTimer = this.histogram.startTimer();
    return next.handle().pipe(
      finalize(() => {
        const status = res.statusCode.toString();
        this.counter.inc({ service: this.SERVICE_NAME, method, route, status });
        endTimer({
          service: this.SERVICE_NAME, method, route, status
        });
        this.inFlight.dec({ service: this.SERVICE_NAME });
      })
    );

  }

}