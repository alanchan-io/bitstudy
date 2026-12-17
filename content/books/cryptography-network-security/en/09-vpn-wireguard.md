---
title: 'VPN and WireGuard'
order: 9
level: 2
minutes: 24
summary: 'A VPN creates an encrypted tunnel across an untrusted network. This chapter explains what a VPN can and cannot do, compares common protocols such as IPsec and OpenVPN, and takes apart how WireGuard, the most popular VPN protocol today, achieves security through simple design.'
---

:::note[📌 Key points of this chapter]
A **VPN (Virtual Private Network)** is an “encrypted tunnel” built over the public internet: data leaves your device, gets wrapped in encryption, passes through a VPN server, and only then enters the internet. This chapter explains what VPNs are for and where their limits are, compares several common VPN protocols (IPsec, OpenVPN, WireGuard), then looks closely at how **WireGuard** is designed to be both simple and secure with modern cryptographic tools. Finally, we cover practical settings and things to watch out for.
:::

## 9-1 What a VPN is and what it can do

### The basic idea of a tunnel

Without a VPN, your data goes straight from your device to the destination website. With a VPN:

```text
你的裝置 ──[加密隧道]──► VPN 伺服器 ──► 目的網站
```

- Between your device and the VPN server there is an encrypted channel.
- The VPN server then connects to the destination website using its own address.
- The destination website sees the VPN server's address as the source, not yours.

### What a VPN can do

| Use | Description |
| --- | --- |
| Remote access to a company's internal network | Connect to the company network from home and use internal systems |
| Protect traffic on public Wi-Fi | In a café, keep others on the same network from seeing your content |
| Change the outward-facing IP and region | Make websites see the VPN server's location |
| Bypass some network restrictions | Reach destinations in restricted network environments |

### What a VPN cannot do (common misconceptions)

| Misconception | Reality |
| --- | --- |
| “With a VPN you are completely anonymous” | The VPN server can see your traffic; whether it keeps logs also matters |
| “A VPN blocks viruses” | It does not scan for malware; a malicious download still gets downloaded |
| “A VPN protects your accounts from being stolen” | Phishing sites can still trick you out of your password |
| “A VPN makes the internet legally private” | Depending on local law and the VPN's policies, data may still be retained |

:::tip[💡 Tip]
When choosing a VPN, ask three questions: (1) Who runs it? (Is it transparent?) (2) What is its logging policy? (3) Is it a marketing “free VPN” or a service that takes security seriously? (Free VPNs often make money by analysing your data or showing ads.)
:::

:::warning[⚠️ Common mistake]
“Once I'm on a VPN, people on the same Wi-Fi can't see which sites I visit.” The stretch from you to the VPN server is encrypted, but if **DNS queries** do not go through the VPN, or the system has a DNS leak, the domains you visit can still be exposed.
:::

:::example[📝 Example 1: Does this need a VPN?]
**Task**: Which of the following situations is best suited to a VPN? (1) Connecting from home to the company's internal ERP system (2) Wanting to be completely anonymous online (3) Looking something up on airport Wi-Fi without others on the same network watching.

**Steps**:

1. (1) A company's internal network is usually reachable only from inside → a remote-access VPN is the standard approach.
2. (2) Complete anonymity is hard; a VPN is only one piece. Browsing habits and logged-in accounts reveal your identity.
3. (3) On public Wi-Fi, a VPN protects traffic in transit and reduces the risk of eavesdropping.

**Answer**: (1) and (3) are suitable; (2) cannot be achieved with a VPN alone.
:::

:::example[📝 Example 2: What does the VPN server see?]
**Task**: You connect to a commercial VPN and open your bank's website over HTTPS. What can the VPN provider see? What can it not see?

**Steps**:

1. The VPN server can see the destination IP and domain of your connection (through DNS or SNI).
2. The bank's website content is encrypted by HTTPS, so the VPN server cannot see it.
3. If the site is HTTP, the VPN server can see the content.

**Answer**: The VPN provider can see which website you connect to (domain or IP), but not HTTPS content; it can see HTTP content.
:::

:::quiz[🧠 Quiz 9-1]
**1. How does a VPN basically work?**
- [x] It creates an encrypted tunnel between the device and the VPN server
- [ ] It deletes attackers on the network directly
- [ ] It compresses web page content

> Explanation: A VPN creates an encrypted channel between the client and the VPN server, so data is protected before it is sent.

**2. Which of the following is something a VPN cannot do?**
- [x] Make you completely anonymous online
- [ ] Protect traffic on public Wi-Fi
- [ ] Give remote access to a company's internal network

> Explanation: A VPN protects only the data in the tunnel; user behaviour and logins can still reveal identity, so it cannot guarantee complete anonymity.

**3. When you use a commercial VPN, what might the VPN provider see?**
- [x] The destination domain or IP you connect to
- [ ] The content of HTTPS pages
- [ ] The files on your computer

> Explanation: The VPN server can see the destination of a connection, but HTTPS content remains protected by encryption.

**4. What are the possible risks of a “free VPN”?**
- [x] It may log or analyse your traffic, or even inject ads or tamper with data
- [ ] It is always more secure than a paid VPN
- [ ] It needs no servers at all

> Explanation: Free services need a source of income, so they may log or abuse user data.
:::

## 9-2 Common VPN protocols

A VPN is not a single protocol but a family of technologies. Common ones include:

| Protocol | Transport | Encryption / authentication | Assessment |
| --- | --- | --- | --- |
| PPTP | TCP 1723 | Early encryption (MPPE) | No longer secure; should not be used |
| L2TP/IPsec | UDP 500/4500 (IKEv2) | IPsec (ESP) | Old but still common; less so at home |
| IPsec/IKEv2 | UDP 500/4500 | AES, ChaCha20 (IKEv2) | The mainstream for enterprise VPNs; stable |
| OpenVPN | UDP 1194 or TCP 443 | TLS + AES | Open source, versatile, long history |
| WireGuard | UDP 51820 | ChaCha20, Curve25519, BLAKE2 | Modern, simple, fast |
| SSL VPN (browser) | HTTPS | TLS | Often used in a browser or client |

### IPsec and IKEv2

**IPsec** is a family of protocols that protect packets at the IP layer:

- **ESP** encrypts and authenticates packet contents.
- **IKEv2** handles authenticating both sides and negotiating keys (using Diffie–Hellman).
- Suited to enterprise “site-to-site” and “remote access” VPNs, and often built into phone systems.

### OpenVPN

- Open source, can use TLS for authentication, and can run over UDP/TCP.
- Because it can use TCP 443, it gets through firewalls more easily.
- More configuration than most, with average performance.

### Why PPTP should no longer be used

PPTP's authentication and encryption algorithms are too old (MS-CHAPv2, MPPE) and have been shown to be easy to break. New deployments should use IKEv2 or WireGuard instead.

:::tip[💡 Tip]
If an enterprise VPN supports IKEv2 or WireGuard, those two are usually the first choice; if you need very broad compatibility, OpenVPN is a safe bet. If you come across old equipment that only supports PPTP, plan to replace it.
:::

:::warning[⚠️ Common mistake]
“The older the VPN protocol, the more stable it is.” Stability and security are two different things. Old protocols (PPTP, some L2TP) are no longer suitable for new deployments from a security point of view.
:::

:::example[📝 Example 1: Choosing a VPN protocol]
**Task**: Which VPN protocol suits each of the following? (1) A company wants employees to connect from home to its internal network (2) An individual wants to connect quickly from a phone to a home NAS (3) You need to get through a strict firewall.

**Steps**:

1. (1) Enterprise environment → IKEv2/IPsec or WireGuard.
2. (2) Phone systems have built-in IKEv2 support; WireGuard also has clients for every platform.
3. (3) To get through a restrictive firewall, OpenVPN over TCP 443 or an SSL VPN is more likely to succeed.

**Answer**: (1) IKEv2 or WireGuard (2) IKEv2 or WireGuard (3) OpenVPN (TCP 443) or SSL VPN.
:::

:::example[📝 Example 2: Why is PPTP insecure?]
**Task**: A company still uses a PPTP VPN. Give at least two reasons why it should be replaced.

**Steps**:

1. PPTP uses the old MS-CHAPv2 authentication, which has been shown to be breakable.
2. Its MPPE encryption is not strong enough.
3. New protocols (IKEv2, WireGuard) are better in both security and maintainability.

**Answer**: Its authentication can be broken and its encryption is too weak; it should be replaced with a modern protocol such as IKEv2 or WireGuard.
:::

:::quiz[🧠 Quiz 9-2]
**1. Which of the following VPN protocols should no longer be used?**
- [x] PPTP
- [ ] IKEv2
- [ ] WireGuard

> Explanation: PPTP's authentication and encryption have been shown to be insecure, so it should not be used for new deployments.

**2. Which of the following is one of the mainstream protocols for enterprise VPNs?**
- [x] IPsec/IKEv2
- [ ] FTP
- [ ] SNMP

> Explanation: IPsec/IKEv2 is commonly used for enterprise remote access and site-to-site VPNs.

**3. Why does OpenVPN get through firewalls more easily?**
- [x] It can be configured to run over TCP 443, which looks like HTTPS
- [ ] It does not use encryption
- [ ] It can only use UDP

> Explanation: TCP 443 is usually open to the outside, so using it with OpenVPN gives better penetration.

**4. Which set of cryptographic algorithms does WireGuard use?**
- [x] ChaCha20, Curve25519, BLAKE2
- [ ] DES, MD5, RC4
- [ ] SHA-1, RSA, WEP

> Explanation: WireGuard uses modern, efficient cryptographic tools: ChaCha20, Curve25519 and BLAKE2.
:::

## 9-3 How WireGuard works

**WireGuard** is a VPN protocol published by Jason A. Donenfeld in 2016, designed to be “simple, fast and easy to audit”. It has been merged into the Linux kernel, and many commercial VPNs and routers support it.

### Design philosophy

| Principle | Approach |
| --- | --- |
| Less is more | Only a few modern cryptographic algorithms; a few thousand lines of code |
| No choices | Users cannot choose weak cipher suites |
| Secure by default | Uses Curve25519, ChaCha20-Poly1305, BLAKE2s |
| Simple configuration | One public/private key pair per device, connected via a config file |

### Keys and handshake

WireGuard uses **Curve25519** to generate keys:

```text
每台裝置：
  私鑰（保密）
  公鑰 = X25519(私鑰, 基準點)
```

When connecting, the two sides perform a handshake based on the **Noise protocol framework**:

1. Both sides use each other's static public keys and ephemeral keys in an X25519 key exchange.
2. They derive a set of **rotating keys** (different for every connection).
3. The handshake provides forward secrecy.
4. The handshake includes “timestamps and replay protection” so old packets cannot be replayed.

### Data transfer

- Data is encrypted with **ChaCha20-Poly1305**, which also provides integrity.
- Hashing uses **BLAKE2s**.
- Each packet has an increasing counter to prevent replay.
- Packets have fixed padding to reduce traffic analysis.

### Roaming

WireGuard does not bind a client's IP. When your phone switches from Wi-Fi to mobile data, the server updates your address as soon as it receives a valid packet — so switching networks does not drop the connection.

### What the configuration looks like

A WireGuard config file is very concise:

```ini
[Interface]
PrivateKey = <你的私鑰>
Address = 10.0.0.2/24
DNS = 10.0.0.1

[Peer]
PublicKey = <伺服器的公鑰>
Endpoint = vpn.example.com:51820
AllowedIPs = 0.0.0.0/0, ::/0
```

:::tip[💡 Tip]
WireGuard's `AllowedIPs = 0.0.0.0/0, ::/0` means “all traffic goes through the VPN”; if you only want to reach the company intranet, list only the internal subnets (for example `10.0.0.0/24`). Anyone who looks can tell whether you are using a split tunnel.
:::

:::warning[⚠️ Common mistake]
“It's fine to post your WireGuard public key online; anyone can connect.” The public key can be public, but **who is allowed to send traffic to you** must be controlled by firewall rules or peer settings; do not leave unused peers in the config file.
:::

:::example[📝 Example 1: Why is WireGuard simpler?]
**Task**: List two benefits of WireGuard's simple design.

**Steps**:

1. Less code → easier to audit, fewer bugs.
2. No weak options offered → users cannot pick a weak cipher suite by mistake.
3. Good performance, suited to phones and routers.

**Answer**: Less code is easier to audit and there are no weak options; the result is easier maintenance and better security.
:::

:::example[📝 Example 2: Where does forward secrecy come from?]
**Task**: How does WireGuard achieve forward secrecy?

**Steps**:

1. Each handshake generates new ephemeral keys.
2. The session keys are derived by the Noise protocol from the ephemeral and static keys.
3. They are thrown away after use, so even if a private key leaks later, old connection data cannot be decrypted.

**Answer**: Each connection generates new ephemeral keys, and session keys are discarded after use, giving forward secrecy.
:::

:::quiz[🧠 Quiz 9-3]
**1. Which key exchange algorithm does WireGuard use?**
- [x] Curve25519 (X25519)
- [ ] RSA-1024
- [ ] Diffie–Hellman mod 23

> Explanation: WireGuard uses X25519 on Curve25519 for key exchange.

**2. Which protocol framework is WireGuard's handshake design based on?**
- [x] Noise
- [ ] HTTP
- [ ] SMTP

> Explanation: WireGuard's handshake is based on the Noise protocol framework, making the design compact and analysable.

**3. How does WireGuard handle a mobile device switching between Wi-Fi and mobile data?**
- [x] It does not bind the client IP; it updates the address when a valid packet arrives (roaming)
- [ ] It requires a manual reconnection
- [ ] It closes the connection

> Explanation: WireGuard supports roaming: it updates the peer's address as soon as a packet arrives, so the connection survives a network switch.

**4. In a WireGuard config file, what does `AllowedIPs = 0.0.0.0/0, ::/0` mean?**
- [x] All IPv4 and IPv6 traffic goes through the VPN
- [ ] Only connections to localhost are allowed
- [ ] Only DNS is enabled

> Explanation: `0.0.0.0/0` and `::/0` are default routes, meaning all IPv4/IPv6 traffic goes through the VPN.
:::

## 9-4 VPN in practice: self-hosting, commercial VPNs, and split tunneling

### When to use which kind of VPN

| Situation | Recommendation |
| --- | --- |
| Connecting back to the company from outside | The company's enterprise VPN (IKEv2, WireGuard) |
| Protecting traffic on public Wi-Fi | A trusted commercial VPN or your own WireGuard server |
| Reaching a home NAS or home network | Self-hosted WireGuard (for example on a home router, Raspberry Pi or cloud server) |
| Only some apps should use the VPN | Split tunnel |

### Split tunnel and full tunnel

| Mode | Meaning | Difference |
| --- | --- | --- |
| Full tunnel | All traffic goes through the VPN | More complete privacy protection, but speed depends on the VPN server |
| Split tunnel | Only specified subnets go through the VPN | Company internal traffic is protected; the rest uses the normal network |

A split tunnel saves bandwidth, but note: with a split tunnel, ordinary browsing traffic does not go through the VPN, so it is not protected by it.

### DNS leaks

Even if traffic goes through the VPN, if DNS queries still go to your ISP's DNS, the sites you visit are still exposed. What to do:

- Have the VPN push DNS servers (for example with WireGuard's `DNS =`).
- Use encrypted DNS (DoH/DoT).
- Use a DNS leak test tool (search for “DNS leak test”).

### Keeping keys and config files safe

- Do not put private keys in public config files or git repos.
- When a phone or laptop is lost, you should be able to revoke its public key.
- If a peer has only one device, give it one public key, so it can be revoked individually.
- Use keys generated with strong randomness (do not type them in yourself).

:::tip[💡 Tip]
If you want to self-host WireGuard, you can first install it on a cloud free tier or a home server, then connect with the official client. When testing, you can first restrict `AllowedIPs` to the relevant internal subnet only, confirm the connection works, and then adjust the routes to the range you need.
:::

:::warning[⚠️ Common mistake]
“A VPN always means privacy.” The VPN operator can see where your traffic is going; if you are using a company-provided VPN, the company may be able to see what you connect to. Choose the right service for the situation and understand its logging policy.
:::

:::example[📝 Example 1: Split tunnel or full tunnel?]
**Task**: Xiaohong works from home and needs to reach the company's internal systems, but she also wants to watch streaming video at the same time. The company VPN is not very fast. Which mode should she use?

**Steps**:

1. With a full tunnel, all traffic (including video) goes through the company VPN and may be slower.
2. With a split tunnel, only the company subnets go through the VPN, and other traffic goes straight to the internet.
3. Note that with a split tunnel, her other online activity is not protected by the company VPN.

**Answer**: Use a split tunnel, sending internal subnets through the VPN and other traffic over the normal network; but note that ordinary traffic is not protected by the VPN.
:::

:::example[📝 Example 2: How do you check for a DNS leak?]
**Task**: You connect to a VPN, but find that your ISP still knows which domains you visit. What might be the cause? How do you fix it?

**Steps**:

1. The system's DNS may still point to the ISP, because the VPN did not push DNS settings.
2. It may also be that the VPN config file does not set `DNS =`, or the system has not enabled encrypted DNS.
3. Specify a DNS server in the VPN settings, or enable DoH.

**Answer**: DNS is not going through the VPN; check the VPN client's DNS settings, and enable encrypted DNS if available.
:::

:::quiz[🧠 Quiz 9-4]
**1. What is a full-tunnel VPN?**
- [x] All traffic goes through the VPN
- [ ] Only specific apps use the VPN
- [ ] It connects only at boot

> Explanation: Full tunnel means all traffic leaves through the VPN; split tunnel means only some subnets go through the VPN.

**2. What does “DNS leak” mean?**
- [x] DNS queries do not go through the VPN, still exposing which sites you connect to
- [ ] The VPN has been hacked
- [ ] The DNS server is made public

> Explanation: Even if traffic is encrypted, if DNS queries still go to the original server, the domains you visit are exposed.

**3. What should you watch out for when using a split tunnel?**
- [x] Traffic that does not go through the VPN is not protected by it
- [ ] There is nothing to watch out for
- [ ] A split tunnel encrypts all traffic

> Explanation: A split tunnel only sends some traffic through the VPN; the rest travels over the normal connection.

**4. Why is it recommended to use a separate key (peer) for each device?**
- [x] It makes individual revocation easy and isolates risk
- [ ] Because keys are expensive
- [ ] Because otherwise it cannot connect

> Explanation: With one peer per device, a lost device can be revoked on its own without affecting the others.
:::

:::try[🧪 Try it]
Look at the VPN settings on your phone or computer (if you have any). Identify which protocol it uses (IKEv2, WireGuard, OpenVPN…) and whether it is set to full tunnel or split tunnel. If you don't have a VPN, you can use an old computer or a cloud free tier to try installing a WireGuard server (remember to test only on your own private network).
:::

:::challenge[🔥 Challenge]
Design a home VPN plan: there is a NAS at home to access from outside, and an old laptop that could run a WireGuard server. List: the components needed, how keys are generated and distributed, the AllowedIPs settings (split tunnel or full tunnel), the DNS settings, and what to do if a phone is lost.
:::

:::key[🔑 Glossary]
**VPN**: a technology for building an encrypted tunnel over a public network. **Tunnel**: a channel that wraps data in encryption for transport. **IKEv2**: a protocol in the IPsec family for negotiating keys and authentication. **IPsec**: a family of protocols that protect packets at the IP layer. **OpenVPN**: an open-source VPN protocol based on TLS. **WireGuard**: a modern, simplified VPN protocol. **Noise protocol framework**: the basis of WireGuard's handshake design. **Curve25519/X25519**: the key exchange curve used by WireGuard. **ChaCha20-Poly1305**: WireGuard's authenticated encryption. **Roaming**: a device keeps its connection while switching between networks. **Split tunnel**: only some traffic goes through the VPN. **DNS leak**: DNS queries bypass the VPN and expose the domains you visit.
:::

:::exam[🏆 Chapter test: Chapter 9]
**1. How does a VPN basically work?**
- [x] It creates an encrypted tunnel between the client and the VPN server
- [ ] It directly removes attackers from the network
- [ ] It turns web pages into images

> Explanation: A VPN builds an encrypted tunnel from the client to the server, with its contents protected.

**2. Which of the following is something a VPN cannot do?**
- [x] Make users completely anonymous
- [ ] Protect traffic on public Wi-Fi
- [ ] Give remote access to a company's internal network

> Explanation: A VPN provides channel protection; it does not mean your online activity cannot be identified, and it cannot guarantee complete anonymity.

**3. Which of the following VPN protocols should no longer be used?**
- [x] PPTP
- [ ] IKEv2
- [ ] WireGuard

> Explanation: PPTP's authentication and encryption algorithms are too old and have been shown to be breakable.

**4. Which authenticated encryption algorithm does WireGuard use?**
- [x] ChaCha20-Poly1305
- [ ] RC4
- [ ] DES

> Explanation: WireGuard encrypts data with ChaCha20-Poly1305 and hashes with BLAKE2s.

**5. What is WireGuard's handshake design based on?**
- [x] The Noise protocol framework
- [ ] HTTP/2
- [ ] SMTP

> Explanation: WireGuard's handshake follows the Noise protocol framework, providing forward secrecy and peer authentication.

**6. Which curve does WireGuard use for key exchange?**
- [x] Curve25519
- [ ] P-521
- [ ] NIST P-192

> Explanation: WireGuard uses Curve25519 (X25519) for key exchange.

**7. Why does WireGuard support “roaming”?**
- [x] The server does not bind the client address and updates it when a valid packet arrives
- [ ] It automatically switches between Wi-Fi and mobile data
- [ ] It turns off encryption

> Explanation: WireGuard updates the other side's source address when it receives an authenticated packet, so it keeps working after a network switch.

**8. What does “split tunnel” mean?**
- [x] Only specified traffic goes through the VPN; the rest uses the normal network
- [ ] All traffic goes through the VPN
- [ ] No VPN is used at all

> Explanation: A split tunnel sends only specific subnets through the VPN; other traffic goes directly to the internet.

**9. What is a DNS leak?**
- [x] DNS queries bypass the VPN, letting others know which domains you visit
- [ ] The DNS server has been compromised
- [ ] The VPN has turned off DNS

> Explanation: A DNS leak exposes destinations through plain-text DNS even though the traffic itself is encrypted.

**10. Why is it recommended to use a different WireGuard key (peer) for each device?**
- [x] Individual devices can be revoked and told apart
- [ ] Because it is cheaper
- [ ] Because there is no other way

> Explanation: With a separate peer key for each device, you can revoke just that one if it is lost, without affecting other devices.
:::
