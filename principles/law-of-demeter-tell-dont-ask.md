---
id: factoryprinciples.demeter-tell-dont-ask
title: Law of Demeter and Tell, Don't Ask
type: concept
status: active
scope: [software-architecture, context-factory, clean-code, typescript]
owner: Mark Joseph C. Livado
authority: canonical
created: 2026-10-10
lastVerified: 2026-10-10
reviewAfter: 2027-04-10
appliesTo:
  - rules/typescript/api/dto-and-serialization.md
  - rules/typescript/api/module-architecture.md
  - rules/typescript/api/service-layer.md
  - rules/typescript/common/module-and-imports.md
  - rules/typescript/common/monorepo-turborepo.md
  - rules/typescript/common/pragmatic-design.md
  - rules/typescript/common/project-structure.md
  - rules/typescript/common/runtime-validation.md
  - rules/typescript/database/data-access-via-db.md
  - rules/typescript/database/kysely-queries.md
supersedes: []
sources:
  - "Karl Lieberherr & Ian Holland - Assuring Good Style for Object-Oriented Programs, IEEE Software (1989)"
  - "Martin Fowler - TellDontAsk (martinfowler.com/bliki/TellDontAsk.html)"
tags:
  [
    law-of-demeter,
    tell-dont-ask,
    principles,
    architecture,
    typescript,
    clean-code,
  ]
---

# Law of Demeter and Tell, Don't Ask

**Law of Demeter** and **Tell, Don't Ask** form one design rule. Talk only to immediate collaborators, and tell them what to do instead of inspecting their internal state.

## Core Mental Model & Combined Definition

- **Law of Demeter:** A function or method should only invoke methods on:
  1. Itself / its own class parameters;
  2. Objects passed as explicit arguments;
  3. Objects it directly instantiated;
  4. Its direct, immediate collaborators or held fields.
     It must not "reach through" an object graph (e.g., `a.getB().getC().doSomething()`) to interact with a collaborator's internal dependencies.
- **Tell, Don't Ask:** Tell the object that owns the data to run the business action. Do not pull its state out and decide externally.
- **Combined Intent:** Keep decision-making co-located with the state owner. This prevents ripple effects across data models when internal representations change.

## DTOs & Passive Data Structures vs. Domain Objects

A critical distinction governs the application of this combined principle:

- **Domain Entities & Aggregates:** Encapsulate state, business rules, and behavior. Callers must **tell** them what to do. Reaching into domain internals to perform domain decisions is a direct violation.
- **Data Transfer Objects (DTOs), Records, & Payloads:** Passive data carriers expose public fields for transport and mapping. Reading nested DTO fields or parsing input with a schema does not violate Demeter.

## TypeScript Examples

### Non-Conforming (Reach-Through & External Decision Making)

```typescript
// Caller reaches through multiple internal objects and makes a domain decision externally
class OrderProcessor {
  processDiscount(order: Order, discountRate: number): void {
    // Reaching through order -> customer -> loyaltyAccount to decide and mutate balance
    if (order.getCustomer().getLoyaltyAccount().getTier() === "VIP") {
      const currentPoints = order.getCustomer().getLoyaltyAccount().getPoints();
      order
        .getCustomer()
        .getLoyaltyAccount()
        .setPoints(currentPoints + 100);
      order.getPaymentDetails().setDiscount(discountRate);
    }
  }
}
```

### Conforming (Domain: Tell the Owner to Act)

```typescript
// Caller tells the immediate domain aggregate to execute the business action
class OrderProcessor {
  processDiscount(order: Order, discountRate: number): void {
    // The Order aggregate encapsulates its customer and payment relationships
    order.applyLoyaltyPromotion(discountRate);
  }
}
```

### Conforming (DTO, Validation, & Serialization Exception)

```typescript
// Legitimate inspection of passive DTO properties during mapping and serialization
export interface CreateUserDto {
  profile: {
    contact: {
      email: string;
      phoneNumber?: string;
    };
  };
}

// Pure data transformation and serialization reading nested DTO fields is fully valid
export function mapUserDtoToResponse(dto: CreateUserDto): { email: string } {
  return {
    email: dto.profile.contact.email.toLowerCase(),
  };
}
```

## Invariants & Rules

1. **Tell, Don't Ask for Domain State:** Command the state owner to perform the action instead of reading its fields to decide outside.
2. **One Dot per Navigation for Domain Collaborators:** Do not chain method calls through foreign domain objects (`a.b().c().d()`).
3. **Fluent Builders & Stream Pipelines are Permitted:** Chaining fluent builders (`query.select().where()`), promises, streams, or array methods (`arr.map().filter()`) does not violate Demeter.

## Documented Exceptions

- **Data Transfer Objects (DTOs) & API Responses:** Reading nested properties of passive DTOs or API responses is standard and required.
- **Input Validation & Schema Parsing:** Schema validators (e.g. Zod, TypeBox, Valibot) that traverse nested input objects to validate constraints.
- **Serialization & Data Mappers:** Functions specifically designated to translate between database entities, domain models, and external wire representations.
- **Pure Functional Pipelines:** Chaining array methods or pure functional pipes on transparent data structures.

## Cross-References

- [DTO and Serialization](../rules/typescript/api/dto-and-serialization.md)
- [Backend Module Architecture](../rules/typescript/api/module-architecture.md)
- [Service Layer](../rules/typescript/api/service-layer.md)
- [Module Resolution and Import Discipline](../rules/typescript/common/module-and-imports.md)
- [Turborepo Monorepo & Shared `@packages` Standard](../rules/typescript/common/monorepo-turborepo.md)
- [Pragmatic Design Principles](../rules/typescript/common/pragmatic-design.md)
- [React and Next.js Project Structure](../rules/typescript/common/project-structure.md)
- [Runtime Validation and Boundaries](../rules/typescript/common/runtime-validation.md)
- [Data Access via Database](../rules/typescript/database/data-access-via-db.md)
- [Kysely Complex Queries](../rules/typescript/database/kysely-queries.md)
