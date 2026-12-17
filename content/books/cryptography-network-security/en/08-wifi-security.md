---
title: 'Wi-Fi Security: WEP, WPA2, and WPA3'
order: 8
level: 2
minutes: 22
summary: 'Anyone can pick up a wireless signal, so Wi-Fi needs its own encryption. This chapter looks at why WEP failed, what weaknesses the WPA2 four-way handshake has, and how WPA3''s SAE improves on it; finally, it introduces 802.1X and EAP used in enterprise networks.'
---

:::note[📌 Key points of this chapter]
A wired network's signal can only be received through physical cables; a Wi-Fi signal travels through the air, and anyone with an antenna can receive it. That is why Wi-Fi had to be encrypted from day one. This chapter looks at three generations of wireless security in chronological order: **WEP** (already broken), **WPA／WPA2** (still common today), and **WPA3** (the modern standard); finally, it explains the **802.1X／EAP** commonly used in enterprise networks, along with guest networks.
:::

## 8-1 Characteristics and risks of wireless networks

The risks of Wi-Fi are completely different from those of wired networks:

| Risk | Description |
| --- | --- |
| Signals can be received from a distance | A neighbor next door or someone by the roadside can pick up your wireless signal |
| Access points can be faked | An attacker can set up a fake Wi-Fi with the same name (an evil twin) |
| Attackers can inject packets | People on the same network can send packets to each other |
| Physical isolation fails | The network can be reached without entering the building |

So when designing Wi-Fi, two questions have to be considered:

1. **Who can connect to this network?** (Authentication: a pre-shared password, an enterprise account, or an open network)
2. **How is the data on the connection protected?** (Encryption: WEP → WPA → WPA2 → WPA3)

### Common attack scenarios

- **Eavesdropping**: Capturing unencrypted traffic on an open Wi-Fi network.
- **Evil twin**: Setting up a fake access point called “CoffeeShop_Free” to lure people in and then steal their accounts.
- **Downgrade attack**: Inducing a client to use an older protocol or weak encryption.
- **Offline password guessing**: Capturing a WPA handshake, taking it home and slowly guessing the Wi-Fi password.
- **Deauthentication attack (Deauth)**: Sending forged disconnection messages to force a device to reconnect, so that the handshake can be captured.

:::tip[💡 Tip]
When choosing Wi-Fi in a public place, it is best to confirm the correct network name with the shop staff; do not connect to “free hotspots without a password”. For important operations (such as bank transfers), you can use your own mobile hotspot.
:::

:::warning[⚠️ Common mistake]
“A Wi-Fi password makes you safe” — a password only controls who can connect; it does not mean the data after connecting is well protected. With old WEP, it is as if no password were set at all.
:::

:::example[📝 Example 1: How does an evil twin trick people?]
**Task**: Mr. Wang goes to a coffee shop and sees two similarly named Wi-Fi networks: “Cafe-WiFi” and “Cafe-WiFi_Free”. He connects to the free one. What can an attacker do?

**Steps**:

1. The access point was set up by the attacker himself, so all traffic goes through him.
2. If the website Mr. Wang connects to uses HTTP, the attacker can see the contents.
3. If the website uses HTTPS, the attacker may try to redirect him to a fake page or perform a man-in-the-middle attack.
4. The attacker may also be able to find out which domains he visited.

**Answer**: The attacker can monitor and tamper with traffic, collect accounts and website usage habits, and even redirect him to a fake website.
:::

:::example[📝 Example 2: Why must Wi-Fi be encrypted?]
**Task**: Someone says, “My home uses a wired network, so I don't need to worry about Wi-Fi security.” Is this statement correct?

**Steps**:

1. A wired network's signal is not easily picked up by wireless receivers.
2. Wi-Fi signals travel through the air, so anyone within range can receive them.
3. Without encryption, an attacker can see all unencrypted content.

**Answer**: Incorrect. Anyone may receive Wi-Fi signals, so authentication and encryption are needed.
:::

:::quiz[🧠 Quiz 8-1]
**1. What is the main reason Wi-Fi networks need encryption more than wired networks?**
- [x] Wireless signals can be received through the air by people outside the range
- [ ] Wireless network cables are longer
- [ ] Wired networks do not need encryption

> Explanation: Wi-Fi signals travel through the air, and anyone within range can receive them, so encryption is needed for protection.

**2. What is the “evil twin” attack?**
- [x] An attacker sets up a fake access point with the same name to lure devices into connecting
- [ ] An attacker copies your password
- [ ] An attacker physically steals your router

> Explanation: An evil twin draws users in with a fake Wi-Fi access point in order to monitor or tamper with traffic.

**3. Which of the following is a common attack on Wi-Fi?**
- [x] Deauthentication attack (Deauth)
- [ ] Disk defragmentation
- [ ] Memory overflow

> Explanation: Deauth maliciously sends disconnection messages to force devices to reconnect, and is often used to capture the handshake.

**4. Which of the following is the safest way to use public Wi-Fi?**
- [x] Confirm the correct network name with the shop and avoid logging in to sensitive services on public Wi-Fi
- [ ] Connect to a hotspot with “Free” in its name
- [ ] Unencrypted networks are safer than password-protected ones

> Explanation: Confirming the correct name avoids connecting to an evil twin; for sensitive operations, use a mobile network or VPN where possible.
:::

## 8-2 The failure of WEP

**WEP (Wired Equivalent Privacy)** was the first generation of Wi-Fi encryption, introduced in 1997. It was meant to make wireless networks “equivalent to wired” in security. Instead, it became a famous failure in the history of cryptography.

### WEP's design

- It uses the **RC4** stream cipher.
- Each packet uses a “key” made up of a “fixed key + a 24-bit IV (initialization vector)”.
- A CRC-32 checksum (not real message authentication) is added to confirm integrity.

### Why was it broken?

1. **The IV is too short and repeats**: 24 bits gives only about 16 million possibilities. On a busy network, the same IV soon appears again.
2. **The IV is sent in plaintext**: An attacker can easily collect large amounts of “IV + ciphertext”.
3. **RC4's weak keys**: Weak IVs allow the relationship between the key and the keystream to be analyzed.
4. **No real integrity protection**: CRC-32 can be forged.

The well-known **FMS attack** (2001) and **PTW attack** (2007) can recover a WEP key within minutes. Today WEP is equivalent to no encryption at all: anyone can break it with off-the-shelf tools, so **do not use WEP anymore**.

:::tip[💡 Tip]
If the router settings page at home still shows “WEP” or “WPA/WEP mixed mode”, change it immediately to **WPA2-AES** or **WPA3**. Mixed mode gives attackers an opportunity.
:::

:::warning[⚠️ Common mistake]
“WEP's password is long and hard to guess, so it should be fine” — the problem with WEP is not the password length but IV reuse and mathematical weaknesses in the protocol itself; no matter how long the password is, it can be broken.
:::

:::example[📝 Example 1: Where are WEP's weaknesses?]
**Task**: List the three main weaknesses of WEP.

**Steps**:

1. The IV is only 24 bits, so it repeats easily.
2. It uses RC4, and weak IVs leak the keystream.
3. The integrity check is only CRC-32, with no real authentication.

**Answer**: The IV is too short and repeats, RC4 weak-key analysis, and CRC-32 is forgeable.
:::

:::example[📝 Example 2: How can you tell that the router at home is using WEP?]
**Task**: You want to check your home Wi-Fi settings. How do you confirm which security mode it is using?

**Steps**:

1. Log in to the router's administration page (usually by typing `192.168.0.1` or `192.168.1.1` in a browser).
2. Look at the “Security” option in the wireless settings.
3. If you see WEP or TKIP, change it to WPA2 (AES) or WPA3.

**Answer**: Check the wireless security settings in the router's administration page and change it to WPA2-AES or WPA3.
:::

:::quiz[🧠 Quiz 8-2]
**1. Which encryption algorithm does WEP use?**
- [x] RC4
- [ ] AES
- [ ] ChaCha20

> Explanation: WEP uses the RC4 stream cipher and forms each packet's encryption key from a fixed key plus an IV.

**2. How many bits long is WEP's IV?**
- [x] 24 bits
- [ ] 128 bits
- [ ] 8 bits

> Explanation: WEP's IV is only 24 bits and repeats easily, which is one of its main weaknesses.

**3. Why is WEP easy to break?**
- [x] The IV is too short and repeats, RC4 has weak keys, and CRC-32 is not a secure integrity check
- [ ] Because the password it uses is too short
- [ ] Because it has no encryption at all

> Explanation: WEP's design has multiple flaws that let an attacker recover the key in a short time.

**4. Which Wi-Fi security setting should definitely not be used?**
- [x] WEP
- [ ] WPA2-AES
- [ ] WPA3

> Explanation: WEP has been completely broken and should no longer be used.
:::

## 8-3 WPA and WPA2

After WEP was broken, the Wi-Fi Alliance introduced **WPA** (as a transitional measure), followed by **WPA2** (in 2004, the IEEE 802.11i standard). WPA2 was the mainstream for a long time, and many devices still use it today.

### The two modes of WPA2

| Mode | Users | Description |
| --- | --- | --- |
| WPA2-Personal (PSK) | Homes, small offices | Everyone shares one Wi-Fi password |
| WPA2-Enterprise | Companies, schools | Each person uses their own account and password (802.1X／EAP) |

### The WPA2-PSK four-way handshake

WPA2-Personal uses a pre-shared key (PSK, which is the Wi-Fi password) and establishes the encryption key at connection time with a **four-way handshake**:

```text
1. AP → 用戶端：隨機數 ANonce
2. 用戶端 → AP：隨機數 SNonce（並送出 MIC 驗證）
3. AP → 用戶端：傳送已驗證的 MIC
4. 用戶端 → AP：確認
```

Key points:

- Using the Wi-Fi password and two random numbers, each side computes the **pairwise master key (PMK)** and the working keys that follow.
- The two sides exchange one-time random numbers (nonces), ensuring that the key differs for each connection.
- Data afterwards is encrypted with **AES-CCMP** (WPA2 is essentially AES).

### Problems with WPA2

- **KRACK (2017)**: A reinstallation problem in the four-way handshake lets an attacker replay handshake messages. Vendors have fixed it through updates.
- **Offline password guessing**: An attacker can record the handshake packets, take them home and guess the Wi-Fi password offline. If the password is weak, it can be guessed.
- **WPA2's PSK is shared**: Everyone on the same network knows the same password; to revoke someone's access, you can only change the password and make everyone reconnect.

:::tip[💡 Tip]
When choosing a Wi-Fi password, use a fairly long random string (for example, 4–6 random words), and avoid “12345678”, “password”, or your home phone number. Because attackers can guess offline, password strength matters more than you might think.
:::

:::warning[⚠️ Common mistake]
“WPA2 is secure, so a birthday is fine for the Wi-Fi password” — the WPA2 protocol itself is secure, but a password that is too weak can be broken by offline brute force.
:::

:::example[📝 Example 1: Why can't the Wi-Fi password be too simple?]
**Task**: An attacker records the four-way handshake of a Wi-Fi network. What can they do next? How does password strength matter?

**Steps**:

1. With the handshake information, the attacker can try passwords offline on their own computer.
2. Each time they guess a password, they use the same algorithm to check whether it matches the MIC in the handshake.
3. The shorter and simpler the password, the sooner it is guessed; a long random passphrase may take thousands of years.

**Answer**: The attacker can guess offline; the Wi-Fi password must be long enough and random.
:::

:::example[📝 Example 2: How do you manage the family Wi-Fi?]
**Task**: Xiaoming's family gave their WPA2 password to many relatives, and now they want to “revoke one relative's connection permission”. What should he do?

**Steps**:

1. With WPA2-Personal, everyone shares the same password.
2. There is no way to revoke access for just one relative (unless MAC filtering on the AP is used, but that can be spoofed).
3. The right solution is to change the Wi-Fi password so everyone enters it again; or move to WPA3 or Enterprise (802.1X) to manage individual accounts.

**Answer**: Change to a new random password and tell the people who should keep access; in the future, consider enterprise mode with individual accounts.
:::

:::quiz[🧠 Quiz 8-3]
**1. What does WPA2-Personal use to determine the connection key?**
- [x] The pre-shared Wi-Fi password and the random numbers exchanged during the handshake
- [ ] Only the Wi-Fi name
- [ ] The router's serial number

> Explanation: WPA2-PSK uses the shared password and two nonces, run through an algorithm, to derive the key.

**2. What is the purpose of the WPA2 four-way handshake?**
- [x] Exchange random numbers, each side derives and confirms the working keys
- [ ] Update the router firmware
- [ ] Assign IP addresses

> Explanation: The four-way handshake confirms that both sides have the PSK and establishes the working keys; assigning IP addresses is the job of DHCP.

**3. Which encryption algorithm does WPA2 use for data?**
- [x] AES (CCMP)
- [ ] RC4
- [ ] DES

> Explanation: WPA2 encrypts data with AES-CCMP, which is much more secure than WEP's RC4.

**4. Why can't the WPA2-Personal Wi-Fi password be too simple?**
- [x] An attacker can try a large number of passwords offline
- [ ] A simple password makes the network slow
- [ ] A simple password cannot encrypt data

> Explanation: Once the attacker has the handshake information, they guess offline, and weak passwords are broken quickly.
:::

## 8-4 WPA3 and enterprise networks

### Improvements in WPA3

**WPA3** (introduced in 2018) is the latest generation of the Wi-Fi security standard. Its main improvements:

| Item | WPA2 | WPA3 |
| --- | --- | --- |
| Personal-mode handshake | Four-way handshake (PSK) | **SAE** (Dragonfly) |
| Offline password guessing | Can guess offline using a captured handshake | Each connection is an interactive authentication, harder to guess offline |
| Forward secrecy | Weaker | Each session has its own key |
| Open networks | No encryption | **OWE** (Opportunistic Wireless Encryption): encryption even without a password |
| Management frames | None | **PMF** (Protected Management Frames) prevents forged disconnection messages |
| 192-bit encryption | None | Enterprise mode can optionally use 192-bit security |

### SAE (Simultaneous Authentication of Equals)

WPA3-Personal replaces the WPA2 four-way handshake with **SAE**. SAE is a kind of **password-authenticated key exchange (PAKE)**:

- Both sides authenticate each other as “equals”.
- Each connection is different; even if an attacker records the handshake, it is very hard to guess the password offline.
- It also provides forward secrecy.

### Limitations of WPA3

- “Downgrade to WPA2” attacks on WPA3 have been studied: an attacker may try to trick a device into using WPA2. If an access point supports WPA3 but also accepts WPA2, you still need to be careful.
- Some older devices do not support WPA3, so many home networks enable a WPA2／WPA3 transition mode at the same time.

### 802.1X and EAP in enterprise mode

Companies and schools usually use **WPA2/WPA3-Enterprise**, which is IEEE **802.1X** access control:

| Role | Description |
| --- | --- |
| Supplicant (client) | Your computer or phone |
| Authenticator (AP) | The wireless access point, which forwards authentication messages |
| Authentication Server | Usually a **RADIUS** server |

EAP (Extensible Authentication Protocol) handles the actual authentication method. Common ones include:

- **PEAP**, **TTLS**: Use a server certificate to protect the inner username/password authentication.
- **EAP-TLS**: Both sides use certificates (the most secure, but the most troublesome to deploy).

The advantage of enterprise mode is that **each person has an individual account**; when someone leaves, you just disable that account and don't have to change everyone's password.

### Guest networks

Many routers can enable a “guest network”:

- It is isolated from the main network (guests cannot reach your NAS or printer).
- You can set an expiry time or a usage limit.
- The guest network can also be configured separately with WPA2／WPA3.

:::tip[💡 Tip]
There are 3 things you can check for home router security: ① update the firmware ② use WPA2-AES or WPA3 ③ set a sufficiently long Wi-Fi password and router admin password. You can also turn off WPS (some WPS implementations have vulnerabilities).
:::

:::warning[⚠️ Common mistake]
“Once WPA3 arrives, no attack can touch you” — WPA3 is indeed stronger, but you still need to watch out for downgrade attacks, update firmware, and set strong passwords. Security is holistic; buying a new version does not solve everything forever.
:::

:::example[📝 Example 1: How does WPA3 prevent offline password guessing?]
**Task**: With WPA2, an attacker can record the handshake, go home and slowly guess the password. Why does WPA3's SAE make this harder?

**Steps**:

1. The WPA2 four-way handshake contains information that can be verified independently offline, so guessing can be done offline.
2. WPA3's SAE is a PAKE (password-authenticated key exchange) that requires interaction for every connection.
3. The attacker must make repeated attempts against the access point to test password guesses; online attempts are easy to detect and limit.

**Answer**: SAE requires interaction with the access point for every connection, making large-scale offline guessing infeasible.
:::

:::example[📝 Example 2: A company wants to switch its enterprise Wi-Fi]
**Task**: A company currently uses WPA2-Personal, with one password shared by the whole company. What components are needed to change to WPA2-Enterprise?

**Steps**:

1. Clients: employees' computers or phones are configured for EAP authentication (username/password or certificate).
2. Access points (APs): must support 802.1X and be configured to point to the authentication server.
3. Authentication server: a RADIUS server connected to the company's account system (such as AD／LDAP).

**Answer**: You need 802.1X-capable APs and a RADIUS server, plus individual accounts for employees.
:::

:::quiz[🧠 Quiz 8-4]
**1. Which handshake protocol does WPA3-Personal use to replace the WPA2 four-way handshake?**
- [x] SAE
- [ ] RC4
- [ ] TLS

> Explanation: WPA3-Personal uses SAE (Simultaneous Authentication of Equals).

**2. What is WPA3's improvement for open networks?**
- [x] OWE: encryption even without a password
- [ ] Removing all encryption
- [ ] Switching back to WEP

> Explanation: OWE (Opportunistic Wireless Encryption) provides an encrypted connection for open networks without a password.

**3. Which server is most commonly used in 802.1X enterprise mode?**
- [x] RADIUS
- [ ] DNS
- [ ] SMTP

> Explanation: 802.1X is usually used with a RADIUS server for authentication.

**4. What is the main advantage of enterprise mode over personal mode?**
- [x] Each person has an individual account that can be managed and revoked separately
- [ ] It is faster
- [ ] No password is needed

> Explanation: Enterprise mode gives each user their own identity, so when someone leaves you only need to disable that account.
:::

:::try[🧪 Try it yourself]
Open your phone's Wi-Fi settings and see which security method your home network shows (WPA2／WPA3). If you can get into the router's administration page, look for a “WPS” option and turn it off; also check that the guest network has the “isolate from main network” feature enabled.
:::

:::challenge[🔥 Challenge]
You are planning Wi-Fi security for a three-person household: the parents use laptops and phones, the child has a tablet, and the grandmother uses the guest network when she visits. Write down your recommended router settings (including security mode, password policy, guest network, firmware updates and WPS).
:::

:::key[🔑 Glossary]
**WEP**: The first generation of Wi-Fi encryption, defeated by its short IV, RC4 weaknesses and CRC-32 problems. **WPA**: A transitional solution for WEP. **WPA2**: The mainstream standard using AES-CCMP, with Personal and Enterprise modes. **Four-way handshake**: The process by which WPA2-PSK establishes the working keys. **KRACK**: A reinstallation attack against the WPA2 four-way handshake. **PSK**: Pre-shared key (the Wi-Fi password). **WPA3**: The latest Wi-Fi security standard. **SAE**: The equal authentication and key exchange used by WPA3. **OWE**: A standard that provides encryption for open networks. **PMF**: A mechanism that protects management frames. **802.1X**: An access control framework for enterprise networks. **EAP**: A family of protocols used in enterprise authentication. **RADIUS**: A common authentication server. **Guest network**: A network isolated from the main network, for guests to use.
:::

:::exam[🏆 Chapter 8 Exam]
**1. Why does Wi-Fi need encryption more than wired networks?**
- [x] Wireless signals travel through the air, so anyone within range can receive them
- [ ] Wired networks do not need encryption
- [ ] Wireless networks are faster

> Explanation: Wi-Fi signals can be intercepted by anyone within range, so encryption is needed for protection.

**2. Which encryption algorithm does WEP use?**
- [x] RC4
- [ ] AES
- [ ] ChaCha20

> Explanation: WEP uses the RC4 stream cipher and uses an IV to generate each packet's key.

**3. Which of the following is NOT a main reason WEP is easy to break?**
- [x] It does not use any key
- [ ] The IV is only 24 bits and repeats easily
- [ ] It uses CRC-32 as the integrity check

> Explanation: WEP does use a key; the problems are IV reuse, RC4 weak keys and an insecure CRC-32.

**4. What is the WPA2-Personal “four-way handshake” used for?**
- [x] Exchanging random numbers and deriving the working keys
- [ ] Obtaining an IP address
- [ ] Updating the firmware

> Explanation: The four-way handshake lets both sides confirm the PSK, exchange nonces and establish the working keys.

**5. Which algorithm does WPA2 use for data encryption?**
- [x] AES (CCMP)
- [ ] RC4
- [ ] DES

> Explanation: WPA2 uses AES-CCMP, far more secure than WEP's RC4.

**6. Why does the WPA2 Wi-Fi password need to be strong?**
- [x] An attacker can capture the handshake and guess offline
- [ ] Password strength affects connection speed
- [ ] A weak password cannot encrypt

> Explanation: An attacker can record the four-way handshake and try offline on their own computer; weak passwords are easy to guess.

**7. What does WPA3-Personal use to replace the WPA2 four-way handshake?**
- [x] SAE
- [ ] 3DES
- [ ] TLS 1.2

> Explanation: WPA3 uses SAE, a kind of equal authentication and key exchange that resists offline guessing.

**8. What is the purpose of OWE?**
- [x] To provide encryption for open Wi-Fi without a password
- [ ] To speed up Wi-Fi connections
- [ ] To replace guest networks

> Explanation: OWE lets open networks be encrypted too, avoiding plaintext.

**9. What is the main benefit of using 802.1X for enterprise Wi-Fi?**
- [x] Each user has an individual account that can be managed and revoked separately
- [ ] No authentication is needed
- [ ] All data can go unencrypted

> Explanation: 802.1X with RADIUS lets each employee authenticate with their own account.

**10. Which of the following is the main purpose of a “guest network”?**
- [x] To be isolated from the main network, reducing the risk of guest devices reaching internal equipment
- [ ] To increase internet speed
- [ ] To replace the router

> Explanation: A guest network isolates guests' devices from the main network of a company or home, lowering risk.
:::
