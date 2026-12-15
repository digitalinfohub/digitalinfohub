# Content data for the Tech Topic guide pages (part 7).
# Each entry renders to /<slug> via scripts/build_topics.py.

TOPICS = [
    {
        "slug": "ssltls",
        "name": "SSL & TLS",
        "short": "SSL & TLS",
        "icon": "🔐",
        "category": "Security",
        "title": "SSL and TLS: How Encrypted Connections Actually Work",
        "meta": "A plain-language guide to SSL and TLS: how the handshake works, what certificates prove, why HTTPS matters, and what TLS does not protect.",
        "lede": "SSL and TLS are the rules that turn an ordinary internet connection into a private, tamper-evident one. The padlock in your browser is only the short summary of what they do.",
        "image": "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?q=80&w=1200&h=630&fit=crop&auto=format",
        "wiki": "https://en.wikipedia.org/wiki/Transport_Layer_Security",
        "keywords": ["SSL", "TLS", "HTTPS", "TLS handshake", "SSL certificate", "certificate authority", "forward secrecy", "encryption in transit"],
        "updated": "2026-12-15",
        "intro": [
            "Every time a padlock appears in your browser, two computers have just finished a short, careful conversation. They agreed on which version of a security protocol to use, checked that the server really controls the domain name you typed, and created a shared secret that nobody listening on the network can read. That protocol is TLS, and most people still call it SSL.",
            "This guide explains what TLS does, walks through the handshake in plain English, shows what a certificate actually proves, and is honest about the things HTTPS cannot protect you from.",
        ],
        "sections": [
            {
                "id": "what-tls-does",
                "h": "What TLS actually does",
                "p": [
                    "TLS sits between your application and the raw internet. When you open an HTTPS address, your browser sends ordinary HTTP requests through a TLS connection. TLS wraps each message and gives three guarantees. Confidentiality means an observer cannot read the content. Integrity means an attacker cannot quietly change a byte in transit. Authentication means the server you reached holds a certificate for the domain you asked for.",
                    "It helps to know what TLS is not. It does not hide which domain you visit: your network can still see the server name, the IP address, and roughly how much you send and when. It does not protect data after it reaches the server, so a poorly secured database is a separate problem. And it does not make a website honest. Phishing sites can install the same free certificates as a bank, which is why the padlock is a statement about the connection, not about the company.",
                ],
                "callout": "The padlock means the connection is private and was not modified in transit. It is not a trust badge for whoever runs the site.",
            },
            {
                "id": "handshake",
                "h": "The handshake in plain English",
                "p": [
                    "Before any web page data moves, the browser and the server run a handshake. Think of it as two people checking ID, agreeing on a shared secret, and writing down the same session keys so they can scramble the rest of the conversation.",
                    "In TLS 1.3 the exchange takes one round trip, so it adds very little delay. Older TLS 1.2 usually needs two round trips, and old SSL versions needed more.",
                ],
                "list": [
                    "ClientHello: the browser lists the TLS versions and cipher suites it supports and sends a public key share for an ephemeral key exchange.",
                    "ServerHello: the server picks a version and cipher suite and returns its own key share.",
                    "Certificate and proof: the server sends its certificate chain and signs the handshake transcript so no one can alter the messages in flight.",
                    "Shared secret: each side combines its private key with the other side's public share to derive the same session keys. The private keys never travel.",
                    "Finished: both sides send an authenticated checksum. If it matches, encrypted HTTP begins.",
                ],
            },
            {
                "id": "certificates",
                "h": "What a certificate proves and who vouches for it",
                "p": [
                    "A certificate is a signed statement that binds a domain name to a public key. It lists the names it covers, an expiry date, the server's public key, and the signature of a certificate authority, or CA. Your browser and operating system ship with a list of trusted root CAs, and the server sends a chain of certificates that leads back to one of them.",
                    "In practice the CA checks control of the domain, usually by having the applicant publish a specific file or DNS record. That is called domain validation. Organisations can pay for extended validation, which adds checks on the legal entity, but the encryption itself is identical. Let's Encrypt and other ACME services made domain-validated certificates free and automatic, with short lifetimes that renew without human effort.",
                    "Certificates can still be misused. Revocation lists and the OCSP protocol exist so browsers can ask whether a certificate was cancelled early. Because soft-fail checks are unreliable, browsers also watch Certificate Transparency logs: public, append-only records of issued certificates that make a rogue certificate for a bank domain visible to anyone monitoring them.",
                ],
            },
            {
                "id": "versions",
                "h": "SSL, TLS 1.2 and TLS 1.3: what changed",
                "p": [
                    "SSL was developed in the 1990s, and TLS 1.0 was effectively SSL 3.1 under a new name. SSL 2.0, SSL 3.0, TLS 1.0 and TLS 1.1 are now formally deprecated and blocked by modern browsers. A well-run service accepts TLS 1.2 and TLS 1.3 only.",
                    "TLS 1.3, published in 2018, removed the weak parts rather than patching them. It dropped RSA key exchange and older cipher modes, encrypted the certificate during the handshake, and made forward secrecy mandatory. Forward secrecy means every session uses fresh ephemeral keys. Even if a server's private key is stolen next year, an attacker cannot decrypt traffic they recorded today.",
                ],
                "callout": "Everyone still says SSL certificate because the name stuck. Your browser is almost certainly speaking TLS 1.3 or TLS 1.2 with that certificate.",
            },
            {
                "id": "practical",
                "h": "What good looks like in practice",
                "p": [
                    "For site owners, TLS is now an operations habit more than a purchase. Turn off old protocol versions, redirect plain HTTP to HTTPS, and send the HSTS header so browsers refuse to fall back to HTTP. Automate renewal, alert well before expiry, and keep private keys on the server with tight file permissions or in a hardware key store.",
                    "For everyone else, the habits are simpler. Never click through a certificate warning, keep the browser and operating system updated so the trusted root list stays current, and treat the padlock as a starting point. Before you type a password or card number, judge the domain and the organisation behind it as well as the encryption.",
                ],
                "list": [
                    "Serve TLS 1.2 and TLS 1.3 only, redirect HTTP to HTTPS, and enable HSTS.",
                    "Automate certificate renewal and alert before anything expires.",
                    "Publish CAA records and watch Certificate Transparency alerts for unexpected certificates.",
                    "As a visitor, read the domain and never bypass a browser security warning.",
                ],
            },
        ],
        "facts": [
            "TLS provides confidentiality, integrity and server authentication for data in transit.",
            "TLS 1.3 completes the handshake in one round trip and requires forward secrecy.",
            "A certificate binds a domain name to a public key and is signed by a certificate authority.",
            "SSL 2.0, SSL 3.0, TLS 1.0 and TLS 1.1 are formally deprecated; new services should use TLS 1.2 or 1.3.",
        ],
        "faq": [
            {
                "q": "Is SSL the same as TLS?",
                "a": "Not exactly. SSL was the original protocol; TLS is the standard that replaced it. People still say SSL certificate and SSL padlock because the name stuck. A modern site should run TLS 1.2 or TLS 1.3 and never offer SSL 3.0.",
            },
            {
                "q": "Does HTTPS hide everything I do online?",
                "a": "No. TLS encrypts the content of each request, but your network can still see the domain you connect to, the server's IP address, the timing and the amount of traffic. The site you visit also sees everything you send it.",
            },
            {
                "q": "Why do some certificates cost money?",
                "a": "Domain-validated certificates are free and automatic from services such as Let's Encrypt. Paid organisation and extended-validation certificates add checks on the legal identity of the owner and sometimes a warranty. They do not encrypt any more strongly than a free certificate.",
            },
            {
                "q": "What is forward secrecy?",
                "a": "Each session derives its keys from temporary, ephemeral values that are discarded afterwards. If the server's long-term private key leaks later, someone who recorded your old traffic still cannot decrypt it. TLS 1.3 requires this; TLS 1.2 provides it when an ECDHE cipher suite is used.",
            },
        ],
        "related": ["cybersecurity", "zerotrustsecurity", "digitalidentity"],
    },
]
