# Foundations: process, network and storage

[한국어](README.ko.md) · [Start here](../start-here/README.md)

## Prerequisites and first steps
Use a test workstation and a terminal (Linux/macOS, or WSL on Windows). A process owns virtual address space; threads share it. A socket connects a process to the network; a file descriptor may represent a socket or file. Containers isolate resources with OS mechanisms, while VMs virtualize a machine.

```bash
uname -a
ps -ef
df -h
# Linux only
free -h
ss -lnt
ip route
```

Interpret RSS separately from virtual memory; disk free bytes separately from inode exhaustion; listening ports separately from successful application readiness. Observe a service with `curl -v http://127.0.0.1:8080/health` after starting the [local lab](../hands-on-labs/README.md). On Windows use Task Manager, Get-Process, Get-NetTCPConnection and Get-Volume.

## Network request order
DNS resolves a name; routing forwards packets; TCP establishes transport; TLS authenticates the server and encrypts; HTTP carries the request. Proxies may terminate TLS and initiate a new authenticated connection. A timeout may be DNS, connect, TLS, server queue or read timeout. Use approved destinations: `dig example.com`, `curl -v https://example.com`; do not disable verification. Linux `ss -s` shows socket summary, not application response time.

## Staff / Principal depth
CPU quota throttling can raise latency even with spare host CPU; check per-cgroup metrics and scheduling. Page cache is reclaimable, unlike a growing application heap. Disk fsync latency and DB WAL durability are related: measure commit latency under realistic storage, not just sequential bandwidth. Compare failure domains across VM, node, rack and region. Capacity is bounded by the bottleneck, not the largest machine. Document OS/kernel/platform support, certificate renewal, patch windows and recovery.

Next: [network operations](../cloud-devops/networking/enterprise-network-operations.md), [architecture](../architecture/README.md), [observability](../operations/README.md).
