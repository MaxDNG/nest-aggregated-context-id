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
