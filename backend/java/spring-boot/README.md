# Spring Boot Practical Guide

This guide covers the structure, delivery, security, and day-to-day operations of Spring Boot applications.

- [Spring Boot Project Structure, Configuration, and Operations](spring-boot-practical-guide.md) · [한국어](spring-boot-practical-guide.ko.md)
- [Korean guide index](README.ko.md)


## Installation, development, adoption and operational failure modes

**Representative failure mode:** unsupported Java/Boot combination

| Stage | Checks and response |
|---|---|
| Pre-installation/adoption | check requirements, BOM and JDK versions |
| Development/integration and diagnosis | inspect wrapper version, verification and startup errors |
| Mitigation and recovery | restore compatible JDK/BOM and upgrade in steps |
| Exit and acceptance | verify fresh build, health and DB integration |

This scenario is an anticipated risk and reference diagnostic, not evidence of actual product installation or production validation. Verify version, environment and permissions; reproduce in isolation before approved changes. Do not declare recovery until business/data state and SLIs are verified. [Common failure handbook](../../../troubleshooting/engineering-failure-handbook.md) · [Enterprise adoption acceptance](../../../reference-architectures/02-enterprise-adoption-delivery.md)


## Additional practical deep dives

- [Complex SQL in MyBatis/JPA](../../../database/06-mybatis-jpa-complex-sql.md)
