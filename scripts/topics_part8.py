# Content data for the Tech Topic guide pages (part 8).
# Each entry renders to /<slug> via scripts/build_topics.py.

TOPICS = [
    {
        "slug": "passkeys",
        "name": "Passkeys",
        "short": "Passkeys",
        "icon": "🔑",
        "category": "Security",
        "title": "Passkeys: How Sign-In Without Passwords Actually Works",
        "meta": "A plain-language guide to passkeys: how public-key sign-in works, why it stops phishing, how synced and device-bound passkeys differ, and what to do when you lose a device.",
        "lede": "A passkey replaces a shared password with a private key that stays on your device. That simple swap changes what can be stolen, what can be phished, and who controls your sign-in.",
        "image": "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?q=80&w=1200&h=630&fit=crop&auto=format",
        "wiki": "https://en.wikipedia.org/wiki/Passkey_(authentication)",
        "keywords": ["passkeys", "passkey", "WebAuthn", "FIDO2", "passwordless login", "phishing-resistant sign-in", "account security"],
        "updated": "2026-12-15",
        "intro": [
            "Most sign-ins still depend on a secret that both you and the website know. Passwords can be guessed, reused across sites, typed into a fake login page and copied from a breached database. Passkeys take a different approach: the website keeps a public key, your phone or computer keeps a private key, and the private key never leaves the device.",
            "This guide explains what a passkey is, walks through what happens when you sign in, shows why it blocks the most common phishing attacks, and is honest about device loss, recovery and the limits of passwordless sign-in.",
        ],
        "sections": [
            {
                "id": "what-is-a-passkey",
                "h": "What a passkey actually is",
                "p": [
                    "A passkey is a credential built on public-key cryptography. When you create one for a website, your device generates a key pair. The public key is sent to the site and stored there. The private key is kept inside your device's secure hardware or an encrypted password manager, protected by a fingerprint, face scan, screen lock or PIN.",
                    "Passkeys are built on the WebAuthn standard, part of the FIDO2 project, so the same passkey can work across browsers and operating systems that support the standard. The site never receives the private key. Even a full database breach leaves attackers with public keys, which cannot be used to sign in on their own.",
                ],
                "callout": "A password is a shared secret that both sides know. A passkey is a key pair where only your device holds the half that proves who you are.",
            },
            {
                "id": "how-sign-in-works",
                "h": "What happens when you sign in",
                "p": [
                    "The flow is short from the user's side: tap your account, approve with your device, and you are in. Under the hood there are two ceremonies. Creating the passkey is called registration; using it later is called authentication.",
                    "During sign-in the website sends a random challenge and names its domain. Your browser or platform asks the authenticator to sign that challenge with the private key associated with that domain. The site checks the signature against the public key it stored at registration. The private key itself never crosses the network.",
                ],
                "list": [
                    "The site asks for a passkey and sends a one-time challenge.",
                    "The browser checks that the site's domain matches the passkey's relying party ID.",
                    "Your device unlocks the private key locally with a biometric scan or PIN, then signs the challenge.",
                    "The site verifies the signature with the stored public key and creates a session.",
                ],
            },
            {
                "id": "why-phishing-fails",
                "h": "Why passkeys stop phishing",
                "p": [
                    "Phishing works because a password is just text. A fake login page can ask you to type it and then replay it on the real site. Passkeys remove that opening. A passkey is bound to the domain where it was created, and the browser refuses to use it on a lookalike address.",
                    "There is no one-time code to send to an attacker either. A passkey proves possession of the private key and signs the exact challenge from the real site, so credential stuffing and password-reuse attacks lose their value as well. The server also never stores a reusable secret that can be copied in a breach.",
                ],
                "callout": "Passkeys are phishing-resistant because the browser checks the domain before it uses the key. A fake login page gets no signature to replay.",
            },
            {
                "id": "synced-vs-device-bound",
                "h": "Synced, device-bound and hardware keys",
                "p": [
                    "Passkeys come in two main styles. Device-bound passkeys stay on one authenticator, such as a laptop's secure enclave or a USB security key. Synced passkeys are copied through an encrypted password manager or platform account, such as iCloud Keychain, Google Password Manager or a third-party password manager, so the same passkey appears on your other devices.",
                    "Syncing makes everyday life much easier: lose a phone and your passkey still opens the account on your new one. The trade-off is that synced passkeys depend on the security of your platform account. Device-bound keys are harder to move, but losing the device can mean losing the credential unless you enrolled a backup. Hardware keys remain useful for high-risk accounts and people who want a physical second factor.",
                ],
                "list": [
                    "Synced passkey: convenient across devices, protected by your platform or password-manager account.",
                    "Device-bound passkey: tied to one piece of hardware, with no cloud copy by default.",
                    "Cross-device sign-in: a desktop site can show a QR code so a nearby phone signs the challenge.",
                    "Hardware security key: a separate device that stores the key and asks for a tap or PIN.",
                ],
            },
            {
                "id": "rollout-and-recovery",
                "h": "Set-up, recovery and rollout",
                "p": [
                    "For most people the sensible order is to add passkeys to the accounts that matter most: email, banking, the password manager itself and the main work accounts. Add more than one device where the service allows it, keep a backup sign-in method such as a security key or recovery codes, and remove old passwords only when you are confident you can get back in.",
                    "For site owners, passkeys should be an addition rather than a forced replacement. Offer passkey creation after sign-in, support conditional UI so the browser can suggest a passkey in the username field, and keep a well-designed fallback for people on older devices. Account recovery deserves real care: a weak reset flow can undo all the phishing resistance that passkeys provide.",
                ],
                "list": [
                    "Enrol two passkeys where possible: for example, a phone and a laptop or hardware key.",
                    "Store recovery codes offline and keep an alternative sign-in method active.",
                    "For site owners, support passkeys alongside passwords and MFA rather than mandating them on day one.",
                    "Log recovery events and review them, because account reset is the most attractive way around strong sign-in.",
                ],
            },
            {
                "id": "limits",
                "h": "What passkeys do not solve",
                "p": [
                    "Passkeys defeat password theft and ordinary phishing, but they are not a complete security guarantee. Someone who already has an open session can still steal the session cookie with malware or copy it from a browser. A device that is unlocked and handed to the wrong person is still a risk. Recovery flows, shared family devices and customer-support call centres can all become softer targets.",
                    "Adoption is also uneven. Some services still do not offer passkeys, and many people have no passkey-capable device yet. Keeping passwords in a password manager, turning on multi-factor authentication and treating account recovery as part of your security plan remain worthwhile habits while the switch happens.",
                ],
            },
        ],
        "facts": [
            "Passkeys use public-key cryptography, so the website never stores a reusable password.",
            "The private key is bound to the site's domain, which blocks ordinary phishing pages.",
            "Synced passkeys make account recovery easier; device-bound passkeys do not leave the hardware.",
            "Account recovery and stolen session cookies are still important risks to manage.",
        ],
        "faq": [
            {
                "q": "Are passkeys safer than passwords?",
                "a": "Yes, for the attacks that hurt most. There is no reusable secret for a server to leak, and a passkey will not sign in to a lookalike domain. That makes passkeys phishing-resistant and removes credential stuffing. You should still protect the device, keep backup access and watch account recovery.",
            },
            {
                "q": "What happens if I lose the device with my passkey?",
                "a": "It depends on the passkey. Synced passkeys stored in iCloud Keychain, Google Password Manager or a password manager usually appear on your other devices. Device-bound passkeys need a second enrolled key or the service's recovery process. That is why enrolling two passkeys or keeping recovery codes is important before you rely on one device.",
            },
            {
                "q": "Do passkeys share my fingerprint or face scan?",
                "a": "No. The biometric scan unlocks the private key on your device. The site only receives a signature made with that key. The fingerprint or face template stays on the device and is not sent to the website.",
            },
            {
                "q": "Can I use passkeys with a password manager?",
                "a": "Yes. Many password managers can store and sync passkeys, and browsers can act as passkey providers on phones and computers. Support depends on the browser, operating system and password manager, so check that your chosen setup works across the devices you use.",
            },
        ],
        "related": ["cybersecurity", "digitalidentity", "zerotrustsecurity"],
    },
]
