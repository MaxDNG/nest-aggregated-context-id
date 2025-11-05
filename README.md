# Option 1: no ContextId (`undefined`)

As it stands, if you run the application and make a request, you will have the following in the logs:

```txt
[Nest] 75095  - 11/05/2025, 7:52:09 PM     LOG [NestFactory] Starting Nest application...
[Nest] 75095  - 11/05/2025, 7:52:09 PM     LOG [InstanceLoader] StrategyBModule dependencies initialized +12ms
[Nest] 75095  - 11/05/2025, 7:52:09 PM     LOG [InstanceLoader] SharedModule dependencies initialized +0ms
[Nest] 75095  - 11/05/2025, 7:52:09 PM     LOG [InstanceLoader] StrategyAModule dependencies initialized +0ms
[Nest] 75095  - 11/05/2025, 7:52:09 PM     LOG [InstanceLoader] AppModule dependencies initialized +0ms
[Nest] 75095  - 11/05/2025, 7:52:09 PM     LOG [RoutesResolver] AppController {/}: +3ms
[Nest] 75095  - 11/05/2025, 7:52:09 PM     LOG [RouterExplorer] Mapped {/, GET} route +1ms
[Nest] 75095  - 11/05/2025, 7:52:09 PM     LOG [NestApplication] Nest application successfully started +2ms
SharedService instantiated
SharedService instantiated
SharedService says: Hello from SharedService!
Registered strategies: [ 'Strategy A', 'Strategy B' ]
```

As you can see, the `SharedService` is instantiated twice (as expected), once strategy module, once for AppService.

# Option 2: using `ContextIdFactory.getByRequest(this.request)`

In this case, the `ContextIdFactory.getByRequest` will fail to resolve the context as it will try to
invoke `AggregateByTenantContextIdStrategy.attach` with the provided `this.request`. But `this.request`
is not a real request, it's the object `{ tenantGuid: 'fake-tenant-guid' }`.

Logs:

```txt
[Nest] 75916  - 11/05/2025, 7:55:25 PM     LOG [NestFactory] Starting Nest application...
[Nest] 75916  - 11/05/2025, 7:55:25 PM     LOG [InstanceLoader] StrategyBModule dependencies initialized +10ms
[Nest] 75916  - 11/05/2025, 7:55:25 PM     LOG [InstanceLoader] SharedModule dependencies initialized +0ms
[Nest] 75916  - 11/05/2025, 7:55:25 PM     LOG [InstanceLoader] StrategyAModule dependencies initialized +1ms
[Nest] 75916  - 11/05/2025, 7:55:25 PM     LOG [InstanceLoader] AppModule dependencies initialized +0ms
[Nest] 75916  - 11/05/2025, 7:55:25 PM     LOG [RoutesResolver] AppController {/}: +3ms
[Nest] 75916  - 11/05/2025, 7:55:25 PM     LOG [RouterExplorer] Mapped {/, GET} route +1ms
[Nest] 75916  - 11/05/2025, 7:55:25 PM     LOG [NestApplication] Nest application successfully started +4ms
{
  tenantGuid: 'fake-tenant-guid',
  contextId: { id: 0.6969757684462223 },
  tenantSubTreeId: { id: 0.12989602652586174 }
}
SharedService instantiated
[Nest] 75916  - 11/05/2025, 7:55:26 PM   ERROR [ExceptionsHandler] TypeError: Cannot read properties of undefined (reading 'x-tenant-id')
    at AggregateByTenantContextIdStrategy.extractTenantGuidFromHttpRequest (/home/ubuntu/workspaces/nest-aggregated-context-id/src/aggregate-strategy.ts:20:37)
    at AggregateByTenantContextIdStrategy.attach (/home/ubuntu/workspaces/nest-aggregated-context-id/src/aggregate-strategy.ts:30:29)
    at ContextIdFactory.getByRequest (/home/ubuntu/workspaces/nest-aggregated-context-id/node_modules/@nestjs/core/helpers/context-id-factory.js:45:56)
    at new StrategyRegistry (/home/ubuntu/workspaces/nest-aggregated-context-id/src/strategy-registry.ts:16:40)
    at Injector.instantiateClass (/home/ubuntu/workspaces/nest-aggregated-context-id/node_modules/@nestjs/core/injector/injector.js:418:19)
    at callback (/home/ubuntu/workspaces/nest-aggregated-context-id/node_modules/@nestjs/core/injector/injector.js:70:45)
    at process.processTicksAndRejections (node:internal/process/task_queues:105:5)
    at async Injector.loadInstance (/home/ubuntu/workspaces/nest-aggregated-context-id/node_modules/@nestjs/core/injector/injector.js:75:13)
    at async Injector.loadProvider (/home/ubuntu/workspaces/nest-aggregated-context-id/node_modules/@nestjs/core/injector/injector.js:103:9)
    at async Injector.resolveComponentHost (/home/ubuntu/workspaces/nest-aggregated-context-id/node_modules/@nestjs/core/injector/injector.js:247:13)

```

# Option 3: using `ModuleRef.registerRequestByContextId`

In this case, the `AggregateByTenantContextIdStrategy.attach` method uses `ModuleRef.registerRequestByContextId` to register the request object for the tenant-specific context ID.
Then when trying to `attach` like in option 2, we check the typeof request and if it's an instance of `AggregatedRequestPayload`, we extract the tenant GUID directly from it.

This seems to work since the logs show only one instantiation of `SharedService`:

```txt
[Nest] 77235  - 11/05/2025, 8:07:49 PM     LOG [NestFactory] Starting Nest application...
[Nest] 77235  - 11/05/2025, 8:07:49 PM     LOG [InstanceLoader] StrategyBModule dependencies initialized +14ms
[Nest] 77235  - 11/05/2025, 8:07:49 PM     LOG [InstanceLoader] SharedModule dependencies initialized +0ms
[Nest] 77235  - 11/05/2025, 8:07:49 PM     LOG [InstanceLoader] StrategyAModule dependencies initialized +0ms
[Nest] 77235  - 11/05/2025, 8:07:49 PM     LOG [InstanceLoader] AppModule dependencies initialized +0ms
[Nest] 77235  - 11/05/2025, 8:07:49 PM     LOG [RoutesResolver] AppController {/}: +3ms
[Nest] 77235  - 11/05/2025, 8:07:49 PM     LOG [RouterExplorer] Mapped {/, GET} route +2ms
[Nest] 77235  - 11/05/2025, 8:07:49 PM     LOG [NestApplication] Nest application successfully started +2ms
AggregateByTenantContextIdStrategy.attach {
  tenantGuid: 'fake-tenant-guid',
  contextId: { id: 0.34418052930662 },
  tenantSubTreeId: { id: 0.6179739908687196 }
}
SharedService instantiated {
  request: AggregatedRequestPayload {
    tenantGuid: 'fake-tenant-guid',
    contextId: { id: 0.6179739908687196 }
  }
}
AggregateByTenantContextIdStrategy.attach {
  tenantGuid: 'fake-tenant-guid',
  contextId: { id: 0.7876865936160236 },
  tenantSubTreeId: { id: 0.6179739908687196 }
}
Strategy Registry ContextId: {
  id: 0.7876865936160236,
  getParent: [Function: resolve],
  payload: AggregatedRequestPayload {
    tenantGuid: 'fake-tenant-guid',
    contextId: { id: 0.6179739908687196 }
  }
}
SharedService says: Hello from SharedService!
Registered strategies: [ 'Strategy A', 'Strategy B' ]
```

One thing I don't understand is that when resolving the `contextId` in the Strategy Registry,
the `contextId` has an id `0.7876865936160236` which is the request context Id, not
the tenantSubtreeId `0.6179739908687196`.

However, it seems Nest is indeed able to resolve the `SharedService` using the tenantSubtreeId since we don't see another instantiation of it!

Bottom line is: what's the best approach? Should I manually register the request with `ModuleRef.registerRequestByContextId` or add the `tenantSubtreeId` to the request payload?
