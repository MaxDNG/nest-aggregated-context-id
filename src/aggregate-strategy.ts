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

export type AggregatedRequestPayload = { tenantGuid: string };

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
    const tenantGuid = this.extractTenantGuidFromHttpRequest(
      request as Request,
    );

    let tenantSubTreeId: ContextId;
    let requestPayload: { tenantGuid: string } | undefined;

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

      requestPayload = { tenantGuid };
    }

    console.log({ tenantGuid, contextId, tenantSubTreeId: tenantSubTreeId! });

    return {
      resolve: (info: HostComponentInfo): ContextId =>
        info.isTreeDurable && tenantGuid ? tenantSubTreeId : contextId,
      payload: requestPayload satisfies AggregatedRequestPayload | undefined,
    };
  }
}
