import { Logger } from '@nestjs/common';
import {
  ContextId,
  ContextIdFactory,
  ContextIdResolver,
  ContextIdStrategy,
  HostComponentInfo,
  ModuleRef,
} from '@nestjs/core';
import { Request } from 'express';

export class AggregatedRequestPayload {
  constructor(
    public readonly tenantGuid: string,
    public readonly contextId: ContextId,
  ) {}
}

export class AggregateByTenantContextIdStrategy implements ContextIdStrategy {
  public static tenants = new Map<string, ContextId>();
  private logger = new Logger(AggregateByTenantContextIdStrategy.name);

  constructor(private readonly moduleRef: ModuleRef) {}

  private extractTenantGuidFromHttpRequest(request: Request): string {
    const tenantId = request.headers['x-tenant-id'];

    if (typeof tenantId === 'string' && tenantId.length > 0) {
      return tenantId;
    }

    return 'fake-tenant-guid';
  }

  attach(contextId: ContextId, request: unknown): ContextIdResolver {
    let tenantGuid: string | undefined;
    if (request instanceof AggregatedRequestPayload) {
      tenantGuid = request.tenantGuid;
    } else {
      tenantGuid = this.extractTenantGuidFromHttpRequest(request as Request);
    }

    let tenantSubTreeId: ContextId;
    let requestPayload: AggregatedRequestPayload | undefined;

    if (tenantGuid) {
      if (AggregateByTenantContextIdStrategy.tenants.has(tenantGuid)) {
        tenantSubTreeId =
          AggregateByTenantContextIdStrategy.tenants.get(tenantGuid)!;
      } else {
        tenantSubTreeId = ContextIdFactory.create();
        AggregateByTenantContextIdStrategy.tenants.set(
          tenantGuid,
          tenantSubTreeId,
        );
      }

      requestPayload = new AggregatedRequestPayload(
        tenantGuid,
        tenantSubTreeId,
      );
    }

    console.log('AggregateByTenantContextIdStrategy.attach', {
      tenantGuid,
      contextId,
      tenantSubTreeId: tenantSubTreeId!,
    });

    return {
      resolve: (info: HostComponentInfo): ContextId =>
        info.isTreeDurable && tenantGuid ? tenantSubTreeId : contextId,
      payload: requestPayload satisfies AggregatedRequestPayload | undefined,
    };
  }
}
