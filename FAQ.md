# FAQ

A practical guide to how these DNS blocklists get built, which version fits your setup, and why some domains are left unblocked on purpose. For a quick, scannable overview of every individual list, see the [Cheat Sheet](CHEATSHEET.md). If a term looks unfamiliar, the [Glossary](#glossary) at the bottom covers this FAQ, the Cheat Sheet, and the main README alike. Just want to know whether one specific domain or IP is blocked and by which list? That's what the [Blocklist Lookup](#listlookup) is for.

## Table of Contents

1. [Quick setup guide](#quicksetup)
2. [Which list version should I use?](#whatshouldiuse)
    - [Why does Ultimate block IP and location lookups?](#iptrackers)
3. [Can I use more than one list at the same time?](#combining)
4. [Which format should I use for my ad blocker or DNS server?](#formats)
5. [How do mini variants, NRD/DGA, and the bypass lists relate to each other?](#listrelationships)
6. [Why aren't ads blocked inside YouTube, Spotify, and other apps?](#inappads)
7. [How are referral domains handled?](#referral)
8. [Why aren't CMPs (cookie consent tools) blocked?](#cmps)
9. [Which lists are available on which DNS services?](#availablelists)
10. [How current is the data, and where can I get it?](#mirrors)
11. [Where does the data come from, and how are the lists built?](#sources)
12. [What is CNAME optimization, and why is a domain blocked without being on a list?](#cname)
13. [How do I check whether a domain or IP is blocked, and by which list?](#listlookup)
14. [How do I get the download links for the lists I picked?](#linkgenerator)
15. [Getting help and reporting issues](#support)
    - [What do the automated comments and labels on my issue mean?](#issuebots)
16. [Licensing and liability](#licensing)
    - [What does the GPL-3.0 mean for my use case?](#gplusecases)
    - [Liability and deployment](#liability)
17. [Glossary](#glossary)

---

## <a name="quicksetup"></a> 1. Quick setup guide

The fast track to getting protection running. You don't need to read the rest of the FAQ first.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://cdn.jsdelivr.net/gh/hagezi/files@latest/assets/images/dark/hagezi-dns-blocklists.svg">
  <source media="(prefers-color-scheme: light)" srcset="https://cdn.jsdelivr.net/gh/hagezi/files@latest/assets/images/light/hagezi-dns-blocklists.svg">
  <img src="https://cdn.jsdelivr.net/gh/hagezi/files@latest/assets/images/dark/hagezi-dns-blocklists.svg">
</picture>

> [!TIP]
> **Want to skip the clicking?** The [Direct Link Generator](#linkgenerator) rolls steps 1 to 4 into a single page: select the app or device you use and it sets the format for you, tick the lists you want, then copy every download link in one go. The steps below still explain what you're choosing, so they're worth a read either way.

1. **Figure out what you're running, and which format it needs.** Are you blocking DNS network-wide (Pi-hole, AdGuard Home, TechnitiumDNS, OPNsense) or in the browser (uBlock Origin, AdGuard browser extension)? Network-wide blocking covers every device on your network, a browser blocker only that one browser. Running both is the better setup (see step 5). If you don't have either and don't want to set one up, use one of the [online DNS services](README.md#dnsservices) instead: they have these lists built in, so you just switch on what you want and skip step 4 entirely. [Section 9](#availablelists) shows which service carries which list. Everyone else: check [section 4](#formats) for the format your tool understands (Adblock, DNSMasq, Wildcard, RPZ, and so on). Tools only read their own format, and you'll need to know yours in step 4.
2. **Pick a version.** The main list comes in five strengths: Light, Normal, Pro, Pro++, and Ultimate. Not sure? Start with [Pro](README.md#pro). It's the go-to recommendation for solid protection without much breakage. Check [section 2](#whatshouldiuse) if you want a different balance of strictness and risk.
3. **Pick Threat Intelligence Feeds (TIF) as well.** The [TIF](README.md#tif) list adds protection against malware and phishing and belongs alongside your main list no matter which strength you picked. If your tool struggles with big lists, take its medium or mini version instead. In a browser content blocker, go straight for Medium or Mini: the full list is meant for DNS servers, and uBlock Origin won't load it at all, see [section 4](#formats).
4. **Grab the links and subscribe.** Every list has its own section in the [README](README.md#overview), reachable from the overview table or the table of contents. That section ends in a small table with one column per format, so right-click (long-press on mobile) the Link under the format from step 1, copy the link address, and paste it into your tool's blocklist or filter subscription settings. Each list needs its own subscription entry, so do that once for your main list and once for TIF. Or let the [Direct Link Generator](#linkgenerator) put the links together instead, see [section 14](#linkgenerator).

   **Worked example, Pi-hole in its current version.** Pi-hole reads the Adblock format (step 1), and say you picked Pro plus TIF in steps 2 and 3. In the README, open the Multi PRO section, right-click the Link in the Adblock column, and copy the link address. Then in Pi-hole: log in to the web interface and open **Lists** under Group Management. Paste the URL into the **Address** field, add a comment if you want one, and click the red **Add blocklist** button. The green **Add allowlist** button right next to it is for allowlists, so watch which one you hit. Now do the same with the link from the Threat Intelligence Feeds section, again the Adblock column. Pi-hole also takes both URLs at once if you separate them with a space or a comma, and still files them as two entries. Last step, and the one people forget: open **Tools, Update Gravity** and click **Update**. Until you do, Pi-hole keeps serving the old data and nothing you just added has any effect.

5. **Add a browser content blocker too.** DNS blocking catches most ads, trackers, and malware, but not everything: some ads and scripts come from the same domains as the content you want. A browser content blocker like uBlock Origin or AdGuard closes that gap and works alongside your DNS setup. [Section 6](#inappads) explains why that matters especially inside apps like YouTube or Spotify.
6. **Check that it's working.** Browse for a few minutes, then open your tool's query log. Blocked entries piling up means the subscription is live. An empty log usually means your devices aren't using that DNS server yet, so the lists never get consulted. Then just browse normally for a day and note anything odd.
7. **If something breaks, find the responsible domain first.** Breakage comes in two shapes. Either the page doesn't come up at all, which shows as a name-resolution error ("server not found" or similar) rather than a normal error page from the site, or the page loads but doesn't behave right: images and videos stay blank, embedded maps, comments, or players never appear, a login or checkout button does nothing. The second kind is the more common one and it's easy to miss, because the site itself looks like it's working. Either way, your query log shows what got blocked while you were on that page. With partial breakage the culprit is almost never the site you're visiting, so look for whatever else was blocked at that moment.
8. **Then fix it.** Run that domain through the [Blocklist Lookup](#listlookup) to see which list blocks it and with which rule, and check [section 2](#whatshouldiuse) for known side effects, especially with Pro++ and Ultimate. To get the site working again, add the domain to your tool's allowlist (some tools call it a whitelist). If you think it shouldn't be blocked at all, or you've found something that should be blocked and isn't, see [section 15](#support).
9. **Keep it current.** These lists update regularly. If your tool doesn't auto-refresh subscribed lists, set a reminder to re-download, and check [section 10](#mirrors) if you want the freshest data possible.

**[Back to top](#table-of-contents)**

---

## <a name="whatshouldiuse"></a> 2. Which list version should I use?

Pick the version that fits how much technical help you have on hand and how much risk of breakage you're okay with. Rule of thumb: the stricter the list, the more protection you get, but also the higher the odds something you wanted to use gets blocked by accident.

The "risk of breakage" ratings below are a rough guide to how aggressively each version filters, not exact false-positive rates.

| Version | Best for | Risk of breakage |
|:---|:---|:---|
| [Light](README.md#light) | Anywhere Normal doesn't fit: an ad blocker that can't handle big lists, or a setting where even Normal's low risk is too much | Minimal. Built to avoid restrictions almost entirely |
| [Normal](README.md#normal) | The default for unattended setups with no admin around to unblock things | Low. Restrictions are rare and usually minor |
| [Pro](README.md#pro) | The go-to default: setups with an admin nearby who can unblock things if needed | Low to moderate. Restrictions are uncommon and easy to work around |
| [Pro++](README.md#proplus) | Experienced users with an admin available | Moderate. Might include some false positives that limit functionality |
| [Ultimate](README.md#ultimate) | Very experienced users with an admin available | High. Deliberately blocks some popular trackers, which can limit app or website functionality |

> [!WARNING]
> Ultimate comes with a few documented side effects worth knowing before you switch:
> - **Meta/Facebook:** some Meta trackers get blocked, which limits Facebook and Facebook Messenger. WhatsApp's graph trackers are blocked too, affecting avatar creation, the in-app help center, and video effects. Everything else in WhatsApp still works fine.
> - **Windows/Xbox:** some Microsoft trackers get blocked, which affects things like Windows Spotlight and Xbox Live Achievements Activity History.
> - **Location and IP trackers:** blocking these keeps your IP and browsing away from third-party geo services, but it can trigger extra CAPTCHAs, wrong regional settings, or reduced functionality on some sites. Why they're blocked at all: [IP and location lookups](#iptrackers).
>
> Running into one of these issues? Check the known-unblock lists for [Meta](share/facebook.txt) and [Microsoft](share/microsoft.txt), or the general [known issues list](share/ultimate-known-issues.txt).

> [!IMPORTANT]
> **Whenever you can, pair your main list with the [Threat Intelligence Feeds (TIF)](README.md#tif) list.**
> - **Worth it at every tier.** Light carries effectively none of the TIF-covered domains. Normal, Pro, Pro++, and Ultimate already carry some as part of their normal build, but never the full feed, so adding TIF still closes gaps. The [Cheat Sheet's Inclusion Matrix](CHEATSHEET.md#inclusionmatrix) shows how much overlap exists per tier.
> - **Too big for your tool?** Use the smaller [medium](README.md#tifmedium) or [mini](README.md#tifmini) version instead. That's also the way to go in any browser content blocker, where I don't recommend the full list at all, see [section 4](#formats).
> - **Optional extras.** There's an [IPv4 list](README.md#tifips) you can run alongside the full, medium, or mini version. On AdGuard Home or AdGuard DNS, [Dandelion Sprout's Anti-Malware List](https://raw.githubusercontent.com/DandelionSprout/adfilt/master/Alternate%20versions%20Anti-Malware%20List/AntiMalwareAdGuardHome.txt) is worth adding too.

**Extra lists worth adding, depending on your goals:**

- **Security focus:** combine TIF with the [Dynamic DNS](README.md#dyndns) list (blocks dynamic DNS services often abused for phishing), the [Badware Hoster](README.md#hoster) list (blocks hosting providers whose infrastructure gets abused for malware a lot), the [Most Abused TLDs](README.md#tlds) list (blocks entire top-level domains with bad reputations, like `.top`, `.shop`, or `.gdn`), and either the [NRD](README.md#nrd) lists (broad) or the [DGA](README.md#nrd) lists (narrower, less noise). Never both at once, see [section 5](#listrelationships).
- **Protecting kids:** combine the [Gambling](README.md#gambling), [Anti Piracy](README.md#piracy), [Safesearch](README.md#safesearch), [DoH/VPN/Tor/Proxy Bypass Full](README.md#bypass_all), [Social Networks](README.md#social), and [NSFW](README.md#nsfw) lists. Heads up: the Social Networks list only blocks traditional platforms (Facebook, Instagram, TikTok, X, Snapchat), not messaging apps like WhatsApp or streaming platforms like Twitch.

> [!NOTE]
> **You usually don't need to add the Fake, Pop-Up Ads, or Native Tracker lists separately.** They're already baked in, though coverage varies by version:
> - The [Fake](README.md#fake) list (scam shops, fake streaming sites, cost traps) isn't included in Light at all. That's by design: Light is built only from domains that appear on the supported Top 1M/10M lists, and fake shops or fake streaming sites generally don't rank there, so they never make the cut. It's fully included in Normal, Pro, Pro++, and Ultimate, and in every TIF variant (TIF, TIF Medium, and TIF Mini). Pro Mini, Pro++ Mini, and Ultimate Mini are the exception: they go through the same Top 1M/10M filter as Light, so most of the Fake list drops out of them too. If you run one of those Minis, add the standalone Fake list or TIF Mini to get it back, see [section 5](#listrelationships).
> - The [Pop-Up Ads](README.md#popupads) list is only partially covered in Light, Normal, and TIF. It's fully included in Pro, Pro++, and Ultimate. Their Mini variants only keep the part that ranks on the Top 1M/10M lists.
> - The [Native Tracker](README.md#native) lists (device and app trackers for Amazon, Apple, Huawei, Microsoft, Samsung, TikTok, LG webOS, Roku, Vivo, OPPO/Realme, and Xiaomi) are integrated at four distinct strengths. Light and Normal share the same baseline, blocking only native trackers that won't break functionality. Pro blocks more than that baseline while still staying out of your way. Pro++ blocks nearly all of them, which can cause some restrictions. Ultimate is the only tier that blocks every native tracker for maximum privacy. Want full native-tracker coverage without moving all the way to Ultimate? Add the specific [device lists](README.md#native) you need on top of your current tier instead.
>
> <a name="rebind"></a>Two more specialized lists are worth a separate mention, since most setups don't need them: [URL Shortener](README.md#urlshortener) (mainly for high-security setups, since it can break legit short links) and [DNS Rebind Protection](README.md#dnsrebind) (works with AdGuard, AdGuard Home, and AdGuard DNS, stops attackers from resolving external domains to your local network's private IP addresses). Other DNS blockers may already have their own rebind protection built in, so check your tool's documentation first. If you do add this list, whitelist your local hostnames, since anything resolving to a local IP gets caught too, for example `@@||fritz.box^` in AdGuard.

### <a name="iptrackers"></a> Why does Ultimate block IP and location lookups when sites can see my IP anyway?

Some sites load a third-party service in your browser to look up your IP address and where you are. Ultimate blocks some of these services on purpose. The lower tiers don't, so if you run into one in Pro++ or below, that's a false positive and worth reporting, see [section 15](#support).

The usual objection is that every site sees your IP anyway. That's true, and blocking doesn't change it. The site you're visiting can look up your location on its own server or pass the data on from there, and no DNS blocker can stop that, for these services or any other tracker.

What blocking does stop is the extra copy in your browser:

- **The third party gets nothing.** A geo service loaded in your browser learns your IP, the time, and usually which page you were on. The same services sit on huge numbers of sites, so they end up seeing a big part of where you go online.
- **The page's scripts don't get the result.** The lookup hands your country, city, and provider to the page, where ad and analytics code can grab it for free.

A site could do the same thing on its own server, but that goes for every tracker, and nobody leaves analytics unblocked for that reason.

**The downsides:**

- It doesn't hide your IP. For that you need a VPN or Tor, and if you already use one, blocking these lookups adds little.
- Server-side lookups keep working.
- Sites may get your region wrong: language, currency, shop country, store finders.
- Fraud and bot checks lean on these services too, so expect more CAPTCHAs or extra checks at login or checkout.
- Geo-restricted services like streaming may refuse access when their check fails.
- Some cookie banners pick their version based on your location, so you might see the wrong one.
- Some lookups are purely functional, and DNS can't tell them apart from tracking when both share a hostname.

If something breaks, allowlist the domain or check the [known issues list](share/ultimate-known-issues.txt).

**[Back to top](#table-of-contents)**

---

## <a name="combining"></a> 3. Can I use more than one list at the same time?

Yes for the add-on lists, no for the main tiers.

The five Multi tiers (Light, Normal, Pro, Pro++, Ultimate) build on each other: each one already covers everything the tiers below it block. Subscribing to two of them adds no protection at all. It just makes your tool download, parse, and hold the same domains twice. **Pick exactly one Multi tier.**

The same applies to the variants of a single list. Full, medium, and mini versions are alternatives: use Pro *or* Pro Mini, TIF *or* TIF Medium *or* TIF Mini, Gambling *or* Gambling Medium *or* Gambling Mini. Running the full list next to its own mini version is pure overhead, since the mini version blocks nothing the full one doesn't, see [section 5](#listrelationships).

<a name="mixingtiers"></a>**What about mixing a tier with another tier's Mini, like Normal + Pro Mini?** It looks like a middle ground, but it isn't. Pro Mini brings in the Pro-only domains with real traffic, and that's where most breakage comes from, since a domain lots of sites and apps rely on is the one that breaks something when you block it. The Pro-only long tail it leaves out rarely causes trouble. So you get nearly all of Pro's breakage risk with only part of its extra protection. Wherever the two tiers differ, the stricter one wins: a broader rule in one list makes the narrower entries in the other redundant, and domains Normal deliberately leaves alone get blocked anyway. Each list is also only CNAME-optimized against itself, so the combination carries entries the stricter tier has already dropped, see [section 12](#cname). If size is the reason, use the Mini of the tier you want and add the standalone [Fake](README.md#fake) list or TIF Mini to get Fake back, see [section 5](#listrelationships).

The standalone add-ons work the other way around. They cover categories the Multi tiers deliberately leave alone, so combining them is exactly how they're meant to be used. A typical setup is one Multi tier plus [TIF](README.md#tif) plus whichever category lists match your goals, see [section 2](#whatshouldiuse) for the usual combinations and the [Cheat Sheet](CHEATSHEET.md#combos) for ready-made ones.

There's one pairing to avoid among the add-ons: [NRD](README.md#nrd) and [DGA](README.md#nrd) aren't meant to run together, since DGA is a filtered subset of NRD. Pick one, see [section 5](#listrelationships).

**[Back to top](#table-of-contents)**

---

## <a name="formats"></a> 4. Which format should I use for my ad blocker or DNS server?

Most lists come in the same five formats. Pick the row that matches your ad blocker or DNS server. A handful of specialty lists ship in fewer or different formats, those are called out right after the table.

There are five formats because different tools read blocklist files differently, the same way a Word document and a plain text file both hold text but aren't interchangeable. A browser-style ad blocker expects the classic filter-rule style shown in the Adblock format, a router package like DNSMasq expects its own short config lines, and a full DNS server expects a format like RPZ that's built into DNS server software itself. For the standard five formats of a given list, the blocked domains are the same; only how they're written down changes.

| Format | Use it with |
|:---|:---|
| Adblock | Pi-hole, AdGuard, AdGuard Home, eBlocker, uBlock Origin, Brave (aggressive mode only), AdBlock-Fast, AdNauseam, Little Snitch Mini (see note below on size limits) |
| DNSMasq | DNSMasq (v2.86 or newer), Diversion (v5 or newer) |
| Wildcard (Asterisk) | Blocky (v0.23 or newer), Nebulo, NetDuma, OPNsense, YogaDNS |
| Wildcard (Domains only) | DNSCloak, DNSCrypt, FRITZ!Box (FRITZ!OS v8.40 or newer), TechnitiumDNS, adblock-lean, PersonalDNSfilter, InviZible Pro |
| RPZ | Bind, Knot, PowerDNS, Unbound, and other software supporting Response Policy Zones |

> [!TIP]
> Not sure which of the five your tool needs? The [Direct Link Generator](#linkgenerator) has a dropdown for exactly that: pick your app or device, and it selects the format for you and builds the download links for whatever lists you tick.

A few lists don't follow this pattern, and a few come with extra technical requirements worth knowing about before you subscribe.

**Lists that don't use the five standard formats**

- **Most Abused TLDs** relies on exclusion rules that work differently from tool to tool. It ships as AdGuard, uBlock Origin, Adblock, Wildcard Asterisk, Wildcard Domains, and RPZ variants, with an aggressive/allowlist pair for the Adblock format, a block/allowlist pair for each of the two Wildcard formats, an aggressive variant for RPZ, and a ControlD folder.
- **NRD/DGA** lists only come as Adblock and plain domain lists.
- **DNS Rebind Protection** only works with AdGuard, AdGuard Home, and AdGuard DNS.
- **DoH IPs** and **TIF IPs** are IP-level lists rather than domain lists.
- **Badware Hoster** and **Most Abused TLDs** also ship as a ControlD folder you can import straight into a ControlD profile. Of the two referral lists (see [section 7](#referral)), only the Referral Allowlist has one.

**Legacy Subdomains and Hosts formats**

These two aren't part of the five above. They were moved out of the main repository into a separate [dns-blocklists-legacy](https://github.com/hagezi/dns-blocklists-legacy) repository.

- **Subdomains** (the full domain plus every subdomain spelled out) works with older tool versions like Blocky before v0.23 and Diversion before v5, plus PersonalBlocklist and pfBlockerNG.
- **Hosts** (with a compressed variant) works with AdAway, uMatrix, OpenSnitch, DNS66, NetGuard, and plain Linux hosts files.

Only a limited set of lists exists in them: Light, Normal, Pro, Pro++, Ultimate, TIF, the DoH-only bypass list, and the Native Tracker device lists in both formats, plus the two referral lists in Subdomains format only. Everything else, including every Mini variant, Fake, Pop-Up Ads, NRD/DGA, and the specialty lists, was never built this way. These formats also can't reliably catch dynamic or previously unknown subdomains, so treat them as a fallback for tools that need them, not a first choice.

**Requirements to check before you subscribe**

- **Little Snitch Mini has a rule-count limit**, so it can't handle the larger lists. It's offered for Light, Normal, Fake, Pop-Up Ads, Anti Piracy, Social Networks, Dynamic DNS, Badware Hoster, URL Shortener, Safesearch Not Supported, both domain-based Bypass lists (Full and DoH only), Gambling Medium, Gambling Mini, and every Mini tier (Pro Mini, Pro++ Mini, Ultimate Mini, TIF Mini). Not offered for the full Pro, Pro++, Ultimate, TIF, TIF Medium, Gambling, or NSFW lists.
- **TIF and TIF Medium** are both too big for AdGuard Mobile for iOS. In AdGuard Home (a different product), the full TIF list needs at least 2 GB of RAM and TIF Medium at least 1 GB. The full list's RPZ version is split into two files, and you need both. If even TIF Medium is too much, use **TIF Mini**.
- **The full TIF list isn't meant for browser content blockers.** It's built for DNS servers and firewalls, and I don't recommend it in browser content blockers like uBlock Origin or the AdGuard extension. uBlock Origin refuses to load it altogether: it's on uBO's [list of unsupported lists](https://github.com/gorhill/uBlock/wiki/Dashboard:-Filter-lists#unsupported-filter-lists-bad-lists) because its size breaks filtering there. In the browser, use TIF Medium or TIF Mini. Everything you load adds up, too: uBO can only handle a limited number of rules across all your lists combined, so if Medium next to other big lists causes trouble, switch to Mini.
- **The three [DoH/VPN/Tor/Proxy Bypass](README.md#bypass) lists** cover different scopes, so pick the one that fits, see [section 5](#listrelationships). Whichever one you pick, pair it with a firewall rule blocking outbound ports 53 and 853, otherwise devices can still reach unencrypted or TLS-based DNS servers directly.
- **Browser content blockers don't follow CNAMEs.** The Multi tiers and their Mini variants are CNAME-optimized for DNS-level blocking, so some domains are only covered through the blocked target they point to. Most browser extensions can't see that link, so a few of those domains get through there. Details in [section 12](#cname).
- **DoH IPs and TIF IPs:** if you run AdGuard Home alongside either one, disable IPv6 resolution there, otherwise a device can slip past the block by resolving the same server over IPv6.

**[Back to top](#table-of-contents)**

---

## <a name="listrelationships"></a> 5. How do mini variants, NRD/DGA, and the bypass lists relate to each other?

A few lists in this collection sound similar or get recommended together, but they aren't interchangeable and aren't always meant to be combined.

**Each mini variant is a size-optimized cut of exactly one specific list.** They all share one goal: give you a list that's as effective as possible with as few domains and rules as possible.

- [Light](README.md#light) is the size-optimized version of **Normal**, just not named "Normal Mini". Like Pro Mini, Pro++ Mini, and Ultimate Mini, it only carries domains that also appear on the Top 1M/10M lists, which is why the [Fake](README.md#fake) list doesn't survive into it.
- [Pro Mini](README.md#promini), [Pro++ Mini](README.md#proplusmini), and [Ultimate Mini](README.md#ultimatemini) are each a cut of that exact tier only, limited to domains that also appear on the Umbrella, Cloudflare, Tranco, Chrome, BuiltWith, Majestic, DomCop, or NetAPI Top 1M/10M lists. They block the same kinds of things as their full tier, but categories that rarely rank there get a lot thinner. Fake shrinks the most, for the same reason it's missing from Light.
- [TIF Mini](README.md#tifmini) is a cut of **TIF Medium**, not the full TIF list directly. Neither of them goes through the Top 1M/10M filter. TIF Medium and TIF Mini are each built from a fixed selection of common, popular threat feeds, and that selection is what sets their size. Everything added to the full TIF list by hand ends up in Medium and Mini too, and like every TIF variant they carry the full [Fake](README.md#fake) list. That's why pairing a Multi Mini with TIF Mini brings Fake coverage back.
- [Gambling Medium](README.md#gamblingmedium) and [Gambling Mini](README.md#gamblingmini) go through the ranking filter too. Medium keeps the domains of the full Gambling list that appear on any of the Top 1M/10M lists the build uses. Mini is a cut of **Gambling Medium**, not the full Gambling list directly, and only keeps what appears on a smaller selection of those rankings.
- Light has no further mini version of its own. It's already the leanest tier in the Multi family.

<a name="parentoptimization"></a>**All size-optimized variants also use parent-domain optimization.** That covers Light, Pro Mini, Pro++ Mini, Ultimate Mini, TIF Medium, TIF Mini, Gambling Medium, and Gambling Mini. If the smaller list carries subdomains of a domain that the bigger list blocks as a whole, it takes over that parent domain instead, and the subdomains drop out. Light and the Multi Minis only take parent domains from their own full tier, so they never block anything their full tier doesn't. TIF Medium and TIF Mini both take them from TIF Full, and Gambling Medium and Gambling Mini both take them from the full Gambling list. Either way, a parent domain only ever comes from the full version of the same list, never from a different tier.

There's no per-category breakdown of what a Mini leaves out. The Top 1M/10M filter runs over the whole list at once, and the rankings change with every build, so a breakdown would be out of date by the next one. To check a specific domain, use the [Blocklist Lookup](#listlookup).

> [!TIP]
> Pick the mini version of the tier you actually want. Grabbing a random "mini" list without matching it to your target tier defeats the purpose, since each one only contains that specific tier's domains, shrunk down.

**[NRD](README.md#nrd) and [DGA](README.md#nrd) are alternatives.** DGA domains are already part of the full NRD list, just filtered down to the high-entropy subset likely generated by malware. That overlap only holds for the day ranges you load, though: `dga30` reaches back 30 days, so it's only fully covered once you stack the NRD bands out to `nrd35-29`. Pick NRD for broader coverage with more noise, or DGA alone for a narrower, lower-noise subset, not both at once.

**NRD and DGA also split their day ranges differently:**

- The full NRD list is split into five files, each covering a distinct, non-overlapping window: 7 days ago to yesterday, 14 to 8 days ago, 21 to 15 days ago, 28 to 22 days ago, and 35 to 29 days ago. These bands are meant to be stacked: for the last 14 days, combine `nrd7` and `nrd14-8`; for 21 days, add `nrd21-15`, and so on.
- The DGA list comes as three rolling windows instead: past 7, past 14, and past 30 days. Each one counts back from today rather than covering a separate slice, so `dga30` already contains everything in `dga14` and `dga7`. Pick the single file that matches how far back you want to go instead of combining them.

**The three [DoH/VPN/Tor/Proxy Bypass](README.md#bypass) lists are nested, so you pick one of the first two:**

- [Bypass Full](README.md#bypass_all) covers encrypted DNS servers plus VPN, Tor, and proxy services, the broadest of the three.
- [DoH only](README.md#bypass_dns) is the narrower encrypted-DNS-only subset.
- [DoH IPs](README.md#bypass_ips) is the IPv4 companion specifically for the DoH-only list, not for VPN/Tor/proxy services, since those don't resolve to a fixed, enumerable IP set the same way encrypted DNS servers do.

**[Back to top](#table-of-contents)**

---

## <a name="inappads"></a> 6. Why aren't ads blocked inside YouTube, Spotify, and other apps?

Because there's nothing separate to block. DNS filtering works by refusing to resolve a domain, which only helps when the unwanted content comes from a domain of its own. Services like YouTube, Spotify, Twitch, Facebook, and plenty of mobile apps serve their ads from the same domains and servers as the actual content, so blocking the ad means blocking the service.

This isn't a gap in these particular lists. It's a limit of DNS-level filtering in general, and no DNS blocklist can work around it. What does work:

- A **browser content blocker** like [uBlock Origin](https://github.com/uBlockOrigin/), AdGuard, or [Ghostery](https://www.ghostery.com/) filters individual requests and page elements inside the page itself, so it can strip out ads served from the very same domain. That's why the README recommends running one alongside DNS blocking, see [Recommendation](README.md#recommendation).
- On mobile, a **client-side blocker** installed on the device (the AdGuard app, for example) can do the same for app traffic.

What the lists do handle is everything that has a domain of its own: third-party ad and tracking networks, telemetry and analytics endpoints, malware and phishing domains, and the native trackers built into devices and operating systems. Treat DNS blocking as the network-wide baseline and a content blocker as the fine-tuned layer on top, see [section 1](#quicksetup).

**[Back to top](#table-of-contents)**

---

## <a name="referral"></a> 7. How are referral domains handled?

Referral domains are the affiliate and tracking links you often see on deal sites like Slickdeals, in emails, or in search results. Most of them stay unblocked on purpose, since they usually only fire when someone clicks a link, not automatically like ads do. A small number does get blocked from Pro upwards, and the breakdown below shows how that changes from tier to tier.

Blocking them would break things like the first result link in a search, and some of these domains double as newsletter unsubscribe links, so blocking them could trap you in unwanted emails instead of freeing you from them.

Here's the breakdown by list version:

- **Light and Normal:** all referral domains are allowed.
- **Pro:** most referral domains are still allowed, but a few get blocked if they're mainly used for other tracking or commonly tied to scam or spam links, even if they could technically also be used for link tracking.
- **Pro++ and Ultimate:** some referral domains that aren't used exclusively for link tracking get blocked, including a handful like `ad.doubleclick.net`, `adservice.google.*`, `app.adjust.*`, and `analytics.adjust.*`. The majority of referral domains that are still used mainly for link tracking stay allowed even at these tiers.

**Allowlist** (keeps all known link trackers unblocked):

| Format | Link |
|:---|:---|
| Adblock (AdGuard, AdGuard Home, uBlock Origin, etc.) | [Download](https://raw.githubusercontent.com/hagezi/dns-blocklists/main/adblock/whitelist-referral.txt) |
| Adblock (Pi-hole v6+, TechnitiumDNS, etc.) | [Download](https://raw.githubusercontent.com/hagezi/dns-blocklists/main/adblock/whitelist-referral-native.txt) |
| Wildcard<br>domains | [Download](https://raw.githubusercontent.com/hagezi/dns-blocklists/main/wildcard/whitelist-referral-onlydomains.txt) |
| ControlD<br>folder | [Download](https://github.com/hagezi/dns-blocklists/blob/main/controld/referral-allow-folder.json) |

Want to block referral domains anyway? (**Not recommended.**) Use the lists below. It's better to apply these in a browser content blocker like uBlock Origin instead of network-wide at the DNS level, since DNS-level blocking is a lot harder to fine-tune once it's live. This list doesn't have a ControlD folder, only the Allowlist above does.

| Format | Link |
|:---|:---|
| Adblock | [Download](https://raw.githubusercontent.com/hagezi/dns-blocklists/main/adblock/blocklist-referral-native.txt) |
| Wildcard<br>domains | [Download](https://raw.githubusercontent.com/hagezi/dns-blocklists/main/wildcard/blocklist-referral-onlydomains.txt) |

**[Back to top](#table-of-contents)**

---

## <a name="cmps"></a> 8. Why aren't CMPs (cookie consent tools) blocked?

Blocking CMPs network-wide breaks a ton of websites and takes away your ability to choose what you're consenting to. In practice, blocking a CMP usually just makes the site assume everything's accepted anyway, since it can no longer show you the consent choice in the first place ([see this discussion](https://github.com/hagezi/dns-blocklists/issues/1979#issuecomment-1870498567)).

Deciding whether to block or auto-allow a specific CMP is a job for content blockers with dedicated filter lists, since those tools can tell which sites should be excluded from blocking a given CMP domain and which shouldn't. One look at the exclusion lists of established cookie filter lists shows why blanket DNS-level blocking can't make those per-site calls.

**[Back to top](#table-of-contents)**

---

## <a name="availablelists"></a> 9. Which lists are available on which DNS services?

Not every DNS provider offers every list. The services in this matrix let you pick individual lists; HaGeZi DNS, DNSBUNKER.org, Public RDNS, RobinGroppe.de, and OpenBLD.net run fixed combinations instead, so they aren't part of it. Here's what's currently available:

| List | AdGuard DNS | ControlD | RethinkDNS | DNSwarden |
|:---|:---:|:---:|:---:|:---:|
| Light | :x: | :green_circle: | :green_circle: | :green_circle: |
| Normal | :green_circle: | :green_circle: | :green_circle: | :green_circle: |
| Pro | :green_circle: | :green_circle: | :green_circle: | :green_circle: |
| Pro++ | :green_circle: | :green_circle: | :green_circle: | :green_circle: |
| Ultimate | :green_circle: | :green_circle: | :green_circle: | :green_circle: |
| TIF | :green_circle: | :green_circle: | :green_circle: | :green_circle: |
| Bypass | :green_circle: | :yellow_circle: | :green_circle: | :x: |
| Dynamic DNS | :green_circle: | :yellow_circle: | :green_circle: | :x: |
| Badware Hoster | :green_circle: | :notebook: | :green_circle: | :x: |
| Most Abused TLDs | :green_circle: | :notebook: | :x: | :x: |
| Anti Piracy | :green_circle: | :yellow_circle: | :x: | :x: |
| Gambling | :green_circle: | :yellow_circle: | :x: | :x: |
| NSFW | :yellow_circle: | :yellow_circle: | :x: | :x: |
| Some other lists | :green_circle: | :x: | :x: | :x: |

**Legend:**

- :green_circle: Fully available as a native list on that service.
- :x: Not available.
- :yellow_circle: Included in the service's own native lists for that category, no separate list needed.
- :notebook: Available as a separate [ControlD folder](https://github.com/hagezi/dns-blocklists/tree/main/controld).

> [!NOTE]
> This table answers "can I get it there", not "how much of it do I get", which is why it uses different symbols than the [coverage matrix](CHEATSHEET.md#inclusionmatrix) in the Cheat Sheet. There's no scale here, a list is either offered or it isn't.

> [!NOTE]
> **"Some other lists" is not a promise of everything.** AdGuard DNS carries a wider selection than the other three services, but not literally every list published here, and its coverage of a category can be partial. The Native Tracker lists are the clearest example: only some of the device lists are offered there. The [AdGuard DNS section in the README](README.md#adguarddns) has the current selection.

Service availability, pricing, and plan limits can change. Check each provider's site for current details.

> [!NOTE]
> A few other free services bundle these lists with fixed presets instead of letting you pick individual versions: [HaGeZi DNS](https://github.com/hagezi/dns-servers) (EU resolvers running Pro + TIF, plus one TIF-only endpoint), [DNSBUNKER.org](https://dnsbunker.org/) (Pro + TIF), [Public RDNS](https://public-rdns.com/) (aggressive, family-safe preset), [RobinGroppe.de](https://www.robingroppe.de/serverzeug/dns-server/) (Pro + TIF, plus the DNSBunker CTI list), and [OpenBLD.net](https://openbld.net/docs/get-started/third-party-filters/hagezi/) (Pro + TIF). Heads up: RethinkDNS only updates its copies once a week, so expect a bit of a lag compared to the source repository.

**[Back to top](#table-of-contents)**

---

## <a name="mirrors"></a> 10. How current is the data, and where can I get it?

The lists are rebuilt several times a day. Every source below serves the same lists. They only differ in how many of those builds they publish:

- **Repository sources.** [GitHub](https://github.com/hagezi/dns-blocklists) is the reference repository, with GitLab and Codeberg as its full repository mirrors. All three publish one build per day, in sync with each other.
- **Build mirror.** [hagezi-mirror.dnsbunker.org](https://hagezi-mirror.dnsbunker.org) is connected directly to the build system and publishes every build as soon as it finishes, which works out to a new version roughly every 4 to 8 hours.

| Source | What it is | Publishes |
|:---|:---|:---|
| [GitHub/jsDelivr](https://github.com/hagezi/dns-blocklists) | Reference repository | Once a day (11:00 a.m. UTC) |
| [gitlab.com/hagezi/mirror](https://gitlab.com/hagezi/mirror) | Repository mirror | Once a day, in sync with GitHub (11:00 a.m. UTC) |
| [codeberg.org/hagezi/mirror2](https://codeberg.org/hagezi/mirror2) | Repository mirror | Once a day, in sync with GitHub (11:00 a.m. UTC) |
| [hagezi-mirror.dnsbunker.org](https://hagezi-mirror.dnsbunker.org) | Build mirror | Every build, roughly every 4 to 8 hours (11:00 a.m. UTC, 7:00 p.m. UTC, 3:00 a.m. UTC) |

> [!TIP]
> Pick by how fresh you need the data. Once a day is plenty for most setups. If you want every build the moment it exists, use the build mirror at [hagezi-mirror.dnsbunker.org](https://hagezi-mirror.dnsbunker.org).

> [!NOTE]
> The GitHub repository occasionally gets compressed and reinitialized to keep its size down. That resets the commit history and invalidates existing forks, so keep it in mind if you maintain a fork or rely on commit history for tracking changes.

**[Back to top](#table-of-contents)**

---

## <a name="sources"></a> 11. Where does the data come from, and how are the lists built?

These lists aren't copies of upstream blocklists. A source listed in [Sources](sources.md) is an input to the build, not something that gets pulled in whole or copied word for word into a tier.

**The short version:** everything from the sources goes into one big, continuously maintained domain database, together with my own data. Every domain in there gets rated: what is it, how relevant is it, and what could break if it's blocked? That rating decides which tier a domain lands in, if any. The published lists are then generated from the database tier by tier, and cleaned up and compacted before they go out.

**Why there are tiers at all.** Every blocklist is a trade-off between coverage and compatibility. The more you block, the more you catch, but the higher the chance that something people use stops working. No single point on that scale fits everyone. A family network with nobody around to unblock things needs something different than a setup run by someone who allowlists a domain in a minute. Each tier is a different answer to the same question: how much risk of breakage is okay here? [Section 2](#whatshouldiuse) shows who each tier is for.

This is a high-level overview. It doesn't document every source, rule, exception, validation method, or tier-specific decision, and the process can change as sources, domain data, and compatibility requirements change.

Here's the process step by step:

1. **Collect input from established sources.**
   The database is fed by established upstream blocklists and privacy or security sources. Wherever possible, I prefer the native lists maintained by their original projects, since those carry the clearest categorization and the shortest path back to whoever added an entry.

   Broad third-party compilations that have already merged multiple sources are used as well. They count as an additional signal, and their entries go through the same evaluation as everything else.

   Nothing from a source gets included unchanged. Every entry is looked at in context, and depending on its rule type, category, observed use, likely breakage, and target tier, it may be normalized, included in one tier but not another, replaced by my own data, or dropped entirely.

   Data on newly registered domains (NRD) and algorithmically generated domains (DGA) feeds into the build as well. Fresh registrations and random-looking machine-generated names are a strong early warning signal, since malicious infrastructure often goes live well before upstream blocklists catch up with it. This data is used to flag suspicious new domains for review, not as a bulk import. The published [NRD and DGA lists](README.md#nrd) are a separate thing you can subscribe to directly, see [section 5](#listrelationships).

2. **Turn rules into plain domain names.**
   Many upstream lists are written for browser blockers. They contain rule types a DNS resolver can't apply, like URL-specific rules, cosmetic filters, exceptions, regular expressions, and wildcard patterns containing `*`.

   The database stores concrete domain names, not the original browser-filter patterns. Rules that already name a concrete domain can be normalized and validated directly. Where a wildcard or regular-expression rule can be interpreted safely at domain level, it may be checked against the supported Top 1M and Top 10M domain-ranking datasets to find real domains that match. Those get stored as individual domain names.

   For example, an upstream wildcard rule like `log-*.example.com` isn't stored as-is. The wildcard part is checked against the Top 1M/10M ranking data to find real, observed subdomains that fit the pattern, for example `log-a2d72.example.com`. Only matching domains that show up in that data get added to the database as plain entries. The original wildcard pattern itself is never published.

   Rules that depend on URLs, paths, page context, exceptions, or ambiguous pattern logic aren't blindly converted into DNS entries, so a broad browser-filter pattern never turns into an equally broad DNS block.

3. **Add my own data.**
   Upstream sources are only part of the input. Independently collected domains, my own domain sets, tier-specific additions, reviewed network-log findings, and confirmed community reports go into the database too.

   This adds DNS-relevant domains that upstream lists are missing, closes coverage gaps, and handles cases that need different treatment at DNS level than in browser-based content blockers.

4. **Rate every domain.**
   Each domain in the database is rated by category, relevance, and what blocking it is expected to do to websites, apps, and devices. That separates the domains that are safe to block for everyone from the ones that can break something.

   Showing up in an external source isn't enough for inclusion. A domain's category, relevance, expected impact, and the intended tier decide whether it belongs in Light, Normal, Pro, Pro++, Ultimate, a separate list, or no published list at all.

   This rating has been refined over many years and still is, and a lot of it is manual work. Sometimes a feed already sets the category or how aggressive a domain is, but much of it comes from experience: user reports, broken sites, and what turned out to be safe to block.

   Domains that are uncertain or hard to classify go into the aggressive tiers first, meaning Pro++, Ultimate, or both. The same goes for domains where it isn't clear yet whether blocking them breaks something. They only move down to Pro or Normal once it's clear that blocking them there won't cause trouble, which is part of the regular maintenance and happens one domain at a time. To illustrate: a domain that does nothing but tracking is an easy call and can be blocked in the lower tiers. A domain that carries tracking but may also be needed for a site or app to work is a harder one. It might be blocked as a whole only in Pro++ or Ultimate, while Pro only carries the subdomains that are clearly tracking-only.

   That's why Pro++ can block a whole domain while Pro only blocks some of its subdomains. It's also why that difference can't simply be evened out automatically: passing rules down from a stricter tier would make the lower tier more aggressive than it's meant to be.

   NRD and DGA data also help decide where a threat-related domain ends up. Some domains from the [TIF](README.md#tif) pool that show up in that data get picked up and carried into the regular tiers, so they're blocked even without TIF subscribed. That's part of why Normal, Pro, Pro++, and Ultimate already cover some TIF domains while never carrying the full feed, see [section 2](#whatshouldiuse). This happens domain by domain after review. The NRD and DGA lists themselves are never merged into a tier, which is why the [Inclusion Matrix](CHEATSHEET.md#inclusionmatrix) shows them as not included.

5. **Build each tier.**
   Light, Normal, Pro, Pro++, and Ultimate all come from the same database, but each one strikes a different balance between blocking coverage and compatibility. They aren't simply the same list with random chunks of entries removed.

   For the main tiers, domains appearing in one or more supported Top 1M or Top 10M ranking datasets are a primary selection signal. These datasets help prioritize domains with broad observed use and keep the lists effective without filling them with large numbers of obscure, inactive, or low-value entries.

   This is a selection principle, not a strict requirement. A domain can still be included where there's a strong reason, for example because it's part of maintained tier-specific data or has been confirmed through review.

   - **Light** is the smallest and most compatibility-focused tier. It's a size-optimized version of Normal, limited to Normal domains that also appear in the supported Top 1M or Top 10M datasets, and aims to avoid meaningful restrictions.
   - **Normal** provides broad everyday blocking with a low risk of restrictions.
   - **Pro** extends coverage while keeping a balanced approach. It's the recommended default for users who can allowlist a domain if needed.
   - **Pro++** is the more aggressive sibling of Pro. It adds blocking that can cause some restrictions and is meant for more experienced users who can handle occasional false positives or manual allowlisting.
   - **Ultimate** is the most aggressive tier. It intentionally blocks additional domains, including some popular trackers, and can affect website, app, or device functionality.

   Pro Mini, Pro++ Mini, and Ultimate Mini are size-optimized versions of their respective full tiers. The goal is a list that's as effective as possible with as few domains and rules as possible, so they contain only domains from the matching full tier that also appear in the supported Top 1M or Top 10M datasets. Light is already the compact version of Normal, built the same way, so it has no separate Mini variant.

   In all of them, categories that rarely rank in those datasets get much thinner. The fake shops and fake streaming sites from the [Fake](README.md#fake) list are the most obvious example: none of them make it into Light, and most of them drop out of Pro Mini, Pro++ Mini, and Ultimate Mini too. TIF Medium and TIF Mini are built differently. They don't use the ranking filter but a fixed selection of popular threat feeds, so they keep the full Fake list, see [section 5](#listrelationships).

6. **Clean up, exclude, and compact.**
   Before a list is published, a few more things happen:

   - **Cleanup.** Invalid, duplicate, and no-longer-appropriate entries are removed. So are dead domains and domains that keep failing to resolve, which currently means 14 days of SERVFAIL answers in a row.
   - **Exclusions.** Domains covered by allowlists or exclusions are left out of the relevant list. Every tier has its own exclusion list for this, with the domains known to cause trouble at that level. It keeps known breakage out of a tier, but it never decides what else gets in, that's what the rating in step 4 is for.
   - **Parent-domain optimization.** The size-optimized variants take over parent domains from their full version where that version blocks the whole domain, and drop the subdomains it covers, see [section 5](#parentoptimization).
   - **CNAME optimization.** In the Multi tiers and their Mini variants, domains that only point to a CNAME target the same list already blocks get removed, since the target catches them anyway. [Section 12](#cname) explains how that works and what it means for browser content blockers.

   Issue reports, community feedback, network-log reviews, and ongoing maintenance then help find false positives and coverage gaps, which feed back into the database.

Not every step applies to every list. Here's which one applies where:

| Build step | Applies to |
|:---|:---|
| Top 1M/10M ranking filter | Light, Pro Mini, Pro++ Mini, Ultimate Mini, Gambling Medium, Gambling Mini (Mini against a smaller selection of the rankings) |
| Fixed selection of feeds instead of the ranking filter | TIF Medium, TIF Mini |
| Parent-domain optimization | Light, Pro Mini, Pro++ Mini, Ultimate Mini, TIF Medium, TIF Mini, Gambling Medium, Gambling Mini |
| CNAME optimization | Light, Normal, Pro, Pro++, Ultimate, Pro Mini, Pro++ Mini, Ultimate Mini |

The base database currently contains around 45 million domains, including historical data from the supported Top 1M and Top 10M sources going back more than 24 months. This historical data helps identify domains with observed use over time, supports the safe conversion of suitable wildcard and regular-expression rules into concrete domains, and helps pick relevant domains for the final lists. The database's size and composition change as it's maintained. The whole build runs several times a day, see [section 10](#mirrors).

**[Back to top](#table-of-contents)**

---

## <a name="cname"></a> 12. What is CNAME optimization, and why is a domain blocked without being on a list?

Some domains don't point to an IP address directly. They point to another domain through a CNAME record, and that domain leads to the actual server. Trackers use this a lot: a harmless looking subdomain of the site you're visiting quietly points to the tracker's real domain. That trick is called CNAME cloaking, see the [glossary](#gl-c).

CNAME optimization turns that around and uses it to keep the lists small. If a list blocks a CNAME target, for example the real domain behind a cloaked tracker, the domains that only point to that target get removed from the list. Blocking the target already catches them, so listing them again would only make the file bigger. This only happens when the target itself is on the same list.

Only the Multi tiers are CNAME-optimized, meaning Light, Normal, Pro, Pro++, and Ultimate plus Pro Mini, Pro++ Mini, and Ultimate Mini. The other lists aren't, and for TIF that's on purpose. The CNAME data behind the optimization is collected after each build and used in the next one, since resolving all those names during the build itself would make it take far too long. That's fine for trackers, whose CNAME setups usually stay the same for years. Threat infrastructure can get repointed within hours, though, so TIF lists every malicious domain explicitly instead of relying on CNAME data that's already a few hours old.

How much that saves depends on the tier, since a stricter tier blocks more targets. In the current builds it's roughly 20,000 domains in Normal, 100,000 in Pro, and 300,000 in Ultimate. The CNAME targets are also added to the Top 1M/10M ranking data the size-optimized lists are filtered against, so Light and the Mini variants keep them and get the same optimization, see [section 5](#listrelationships).

**What this means for you:**

- **On a network-wide DNS filter** like Pi-hole, AdGuard Home, TechnitiumDNS, and others, nothing changes. These tools check the whole CNAME chain, so a domain pointing to a blocked target still gets blocked. Most network-wide blockers work this way.
- **In a browser content blocker,** it's different. Most of them, including the usual extensions in Chrome and other Chromium-based browsers, only see the name a page asks for and don't follow CNAME chains, so a domain that was dropped because its target is blocked can slip through. There are two exceptions: uBlock Origin on Firefox, which can resolve CNAMEs through an API only Firefox offers, and Brave's built-in blocker, which uncloaks CNAMEs on its own. Brave only checks the first and the final name in a chain, though, so a domain whose blocked target sits in the middle of a longer chain can still get through there. If you use the lists in a content blocker, pair it with a network-wide DNS filter whenever you can, see [section 1](#quicksetup).
- **When you combine lists,** each one is only optimized against itself. Run two Multi tiers side by side and the smaller one still carries domains the bigger one already dropped through its own CNAME optimization. It doesn't hurt protection, it just wastes space, and it's one more reason to [pick a single tier](#combining).

**Why a domain can be blocked without being on any list:** if your query log shows a block for a domain you can't find in any list, CNAME optimization is the usual reason. The domain points to a target that is listed, and your DNS filter followed the chain. The [Blocklist Lookup](#listlookup) follows CNAME chains too, up to 8 hops, and shows you which target is responsible. It's also worth checking before you report a domain as missing: if its target is already blocked, it was left out on purpose.

**[Back to top](#table-of-contents)**

---

## <a name="listlookup"></a> 13. How do I check whether a domain or IP is blocked, and by which list?

Use the **Blocklist Lookup**: [hagezi-mirror.dnsbunker.org/listseek.php](https://hagezi-mirror.dnsbunker.org/listseek.php)

Paste in one entry or a whole batch, one per line and up to 50 per query, hit Search, and you get a card per entry showing every list that blocks it plus the exact rule doing the blocking. Domains and IPv4 addresses both work, so you can check something like `ads.tracker.net` and `1.1.1.1` in the same run. Wildcard patterns like `*.example.com` work too, listing every matching rule, and you can paste a full URL or bracketed notation (`example[.]com`) straight in. It reads the published lists straight from the build mirror, so the answer always reflects the newest build and you don't have to download files and grep through them yourself.

It's subdomain-aware, which is often the interesting part. Look up `region1.app-measurement.com` and the result shows the rule `||app-measurement.com^`, so you can tell the block comes from a wildcard on the parent domain rather than from an entry for that exact hostname.

It also follows CNAME chains, up to 8 hops. A domain that isn't on any list itself still gets flagged if it points at something that is. That's how CNAME cloaking hides trackers behind a harmless looking first-party name, see the [glossary](#gl-c). The result then shows the full chain, so you can see where the block comes from. That's also how you find domains that were left out of a list by CNAME optimization: they aren't listed themselves, but the Lookup shows the blocked target behind them, see [section 12](#cname). Chains that don't resolve, or hosts hidden behind further server-side redirection, can't be caught this way.

What it's good for:

- **Something broke.** Your query log gives you the domain, the Lookup tells you which list is responsible. If it's a list you subscribe to, allowlist the domain or drop down to a less aggressive tier, see [section 2](#whatshouldiuse).
- **Picking or switching tiers.** Check a domain you depend on before you move. If it shows up under Pro++ but not under Pro, you know exactly what you'd be signing up for.
- **Before you report something.** A report that names the domain, the list, and the rule is much faster to act on, see [section 15](#support).
- **Checking coverage.** A **Not found** result means no published list currently blocks that domain, which is what you want to confirm before a "should be blocked but isn't" report. If the domain has no DNS records at all, you also get a note that it may no longer exist, so you know it's dead rather than just unlisted.

The **NRD and DGA lists aren't searched by default.** They're very large and including them slows the search down noticeably, so if you specifically want to know whether a domain is caught as a newly registered or algorithm-generated domain, tick **Include NRD and DGA lists** for that query. [Section 5](#listrelationships) explains what those lists cover.

> [!NOTE]
> Two things the Lookup can't tell you:
> - **What your own setup does.** It reads the published lists, not your DNS server. Your own allowlist, extra lists from other projects, or a local copy that hasn't refreshed yet can all change what happens on your network.
> - **Whether a domain is harmful.** It reports what the lists contain, not a verdict on the domain itself.
>
> It also reads from the build mirror, which runs ahead of the GitHub, GitLab, and Codeberg copies by up to a day, see [section 10](#mirrors). If you pull your lists from one of those, a fresh match may not have reached your copy yet.

**[Back to top](#table-of-contents)**

---

## <a name="linkgenerator"></a> 14. How do I get the download links for the lists I picked?

Copy them out of the [README](README.md#overview) by hand, one list section at a time, or let the **Direct Link Generator** do it for you: [hagezi-mirror.dnsbunker.org/dlg.html](https://hagezi-mirror.dnsbunker.org/dlg.html)

Pick a source and a format, or just select the app or device you use and it sets the format for you. Then pick one Main Tier, tick the add-ons you want, and every matching link shows up at the bottom of the page. Copy them one by one, or grab the whole set with **Copy all links**.

The source is set to the build mirror by default, since that's the freshest one, but you can switch it to jsDelivr, GitHub, GitLab, or Codeberg and the links change accordingly, see [section 10](#mirrors). That also makes it a quick way to move an existing setup from one source to another: tick the same lists, pick the new source, copy the new links, no URL surgery by hand.

It also knows how the lists relate to each other, so you don't end up with a set that works against itself:

- Lists your tier already covers get greyed out. Pick Pro and the [Fake](README.md#fake) list switches off, because Pro already carries it. With Pro Mini it stays available, since most of Fake isn't in there.
- Where the overlap is only partial it says so instead of hiding the list, for example [Pop-Up Ads](README.md#popupads) on Light or Normal.
- [NRD and DGA](README.md#nrd) lock each other out, since you only want one of them, see [section 5](#listrelationships).
- The two referral lists do the same, and which of them is on offer depends on your tier, see [section 7](#referral).
- Picking the full [TIF](README.md#tif) list in RPZ format hands you both of its files, so you can't end up subscribed to half of it.
- Lists that are unusually large, or powerful enough to cause trouble if you enable them blindly, carry a small badge, so you can see what you're signing up for before you tick it.

**What it doesn't cover.** It only builds links for the five standard formats from [section 4](#formats), so the legacy Subdomains and Hosts formats aren't in there. NRD, DGA, and the two referral lists only show up when the format is Adblock or Wildcard (Domains only). A few lists follow their own naming scheme and are left out entirely: [Most Abused TLDs](README.md#tlds), [DNS Rebind Protection](README.md#dnsrebind), the IP lists for [TIF](README.md#tifips) and [DoH](README.md#bypass_ips), and the ControlD folders. Use the link tables in the README for those.

> [!NOTE]
> The generator only puts URLs together. It doesn't download anything, doesn't verify that a file exists at that address, and has no idea what your DNS filter is currently subscribed to.

**[Back to top](#table-of-contents)**

---

## <a name="support"></a> 15. Getting help and reporting issues

Found a legitimate domain that got blocked, or spotted one that should be blocked but isn't? Report it through the [issue tracker](https://github.com/hagezi/dns-blocklists/issues) on GitHub. That's the only place I take reports, since the issue templates ask for everything I need to get a false positive fixed or a coverage gap closed.

To help get your report resolved quickly, include the exact domain, which list and tier you're using (for example Pro or Ultimate), and, for a false positive, what broke (a specific site, app, or feature) so it can be reproduced and checked. If your tool keeps a query log, a quick look there can confirm the exact domain responsible before you report it, and the [Blocklist Lookup](#listlookup) tells you which lists block it and with which rule. That also goes for a domain you expected on a list and can't find there: it may already be covered through a blocked parent domain or CNAME target, and the Lookup shows that, see [section 12](#cname).

Got a general question rather than a report, or just want to chat? Head to the [GitHub Discussions](https://github.com/hagezi/dns-blocklists/discussions) page. There's also a public [Matrix support chat](https://matrix.to/#/#hagezi-support:tchncs.de?via=tchncs.de) if you'd rather talk things through directly.

### <a name="issuebots"></a> What do the automated comments and labels on my issue mean?

Once you've opened an Allowlist or Denylist request, up to two automated comments show up within a few minutes. They do the routine lookups for me so I can get to your report faster. The decision on a request stays with me.

**Domain check.** This comment looks up every domain from your request with the [Blocklist Lookup](#listlookup) and shows whether it's blocked and by which lists. For allowlist requests, and for denylist requests in the malware and phishing category, it also asks security DNS resolvers like Quad9 and Cloudflare, and threat intelligence services like VirusTotal, about the domain. A ❔ only means a service didn't answer in time. If you edit the domain list in your issue, the check runs again and updates its comment.

**Related issues.** If earlier issues mention the same domains, this comment links them. Have a quick look, I may have handled or declined the same request before.

The Domain check also sets labels on your issue:

| Label | What it means |
|:---|:---|
| `blocked-by-secure-dns` | At least one security DNS resolver blocks a domain from your request. |
| `flagged-by-security-vendor` | Security vendors flag a domain from your request as malicious. |
| `not-listed` | Allowlist requests only: none of the domains you asked about is blocked by my lists. The block comes from somewhere else, usually another blocklist, a browser add-on, or an outdated copy of the lists in your setup. Your DNS filter's query log shows which list did it. |
| `vendor-false-positive` | I set this one by hand after looking at a block or flag and deciding the vendor got it wrong. The two security labels then come off and stay off. |

**Your allowlist request got `blocked-by-secure-dns` or `flagged-by-security-vendor`?** Only whoever runs the site can get a block or flag like that lifted. If that's you, use the links in the Domain check comment to ask the vendors for a review. If it isn't, let the site owner know. Once the block or flag is gone, leave a short comment on the issue. That starts a fresh check, at most once an hour. The check also goes over requests I've marked `waiting for feedback` once a day. When everything comes back clean, the labels come off and a new comment says so.

On a denylist request the same two labels work in your favor, since they back up your report.

**The domains are no longer on my lists?** If a later check finds that none of the requested domains is blocked anymore, the Domain check closes the request as completed, because there's nothing left to unblock.

**[Back to top](#table-of-contents)**

---

## <a name="licensing"></a> 16. Licensing and liability

The lists are published under the [GPL-3.0 license](https://www.gnu.org/licenses/gpl-3.0.html), so you can redistribute, modify, or adapt them, but only within the terms of that license. Check the license in the repository before redistributing the lists as part of your own product or service. Some of the input data comes from third-party sources with their own terms, so if you build directly on that data instead of on the published lists, check those terms too.

### <a name="gplusecases"></a> What does the GPL-3.0 mean for my use case?

The GPL-3.0 allows commercial use. Its conditions kick in when you pass the lists on to others, either as they are or in a modified or merged version. In that case, the license asks you to:

- keep the lists, and any version you made from them, under the GPL-3.0
- include a copy of the license
- make clear where the lists come from and what you changed
- not add any further restrictions on the lists, including through your own app, product, or customer terms

Whether your setup counts as passing the lists on, for example in an app, a device, or a DNS service, isn't something this FAQ can answer for you. The [GPL-3.0 text](https://www.gnu.org/licenses/gpl-3.0.html) is what counts, and if you need certainty for a business use case, have your own legal team look at it.

A few more things worth knowing:

- **No permission needed.** The GPL-3.0 already sets the terms. You don't have to ask first, and please don't send permission requests. They usually end up with the same answer: the license applies.
- **No exceptions.** The lists contain input from third-party sources, so I can't grant extra rights or a non-GPL license for the lists as a whole.
- **Upstream data has limits.** I removed sources whose terms didn't fit, to the best of my knowledge. I only checked the license each source states for itself, though, not the lists that aggregators pull in, so there's no guarantee that every single entry is clean. The details are in [Sources](sources.md#licenses).
- **Domain rankings and reputation data are a separate case.** The Top 1M/10M rankings only help decide which entries make it into a list, and the reputation data from Cloudflare Radar, Netcraft, and Spamhaus only decides which TLDs go on the Most Abused TLDs list. Their files, ranks, scores, and statistics are never published. Their own terms, like Cloudflare's non-commercial license, apply to how the build uses them. Licenses and details are in [Sources](sources.md#domain-rankings-and-reputation-data).
- **Credit is welcome.** It isn't required beyond what the GPL-3.0 asks, but a link to the repository is always nice and helps people find updates and report false positives. Something like "Includes data from HaGeZi DNS Blocklists (https://github.com/hagezi/dns-blocklists), licensed under GPL-3.0" works fine.
- **Keep it fresh, and go easy on the servers.** If you ship copies of the lists, update them at least with every release, more often if you can. Fetch them once on your side and hand them out from there, so not every user device downloads them on its own. Once a day is plenty for most setups, and [section 10](#mirrors) shows how often each source publishes.
- **Send false positives upstream.** If your app or service uses the lists, point your users to the [issue tracker](https://github.com/hagezi/dns-blocklists/issues) for wrong blocks, or collect the reports and pass them on. That way the fix reaches everyone using the lists, see [section 15](#support).
- **Show matches neutrally.** If your app tells users that a domain matched, say it's on a blocklist instead of calling the site malicious. The lists also contain plain analytics and telemetry domains, and false positives happen, see [Liability and deployment](#liability).

This is a plain-language overview, not legal advice. The [Disclaimer section](README.md#disclaimer) and the GPL-3.0 text are the binding versions.

### <a name="liability"></a> Liability and deployment

I publish the lists as-is, with no warranty of accuracy, completeness, or fitness for any particular purpose, and no guarantee that every malicious domain is caught or that no legitimate domain ever gets blocked by mistake. You use them entirely at your own risk, and I'm not liable for damages from use or misuse, except in cases of willful misconduct, gross negligence, or death/personal injury caused by negligence.

Basically, treat these lists as one layer in a bigger security setup. They don't replace firewalls, antivirus or EDR tools, intrusion detection systems, or your own judgment about risk.

A domain being on a list isn't an accusation against whoever runs it. It's a technical filtering decision based on threat data, public rankings, and observed behavior, and any of that can be outdated or wrong. If you operate a domain and think it's listed by mistake, report it and it'll get reviewed, see [section 15](#support).

How you deploy the lists is on you. That matters most when you filter a network other people use, at work, at school, or for guests, and when you use the lists that restrict access rather than block threats, like NSFW, Social Networks, Gambling, Anti Piracy, or the DoH/VPN/Tor/Proxy Bypass list. Employment, telecommunications, and data-protection rules can all come into play, and sorting that out is your job, not mine.

This FAQ entry is a plain-language summary and doesn't cover every detail. The [Disclaimer section](README.md#disclaimer) in the repository is the full, legally binding version. If anything here ever conflicts with it, the Disclaimer section governs.

**[Back to top](#table-of-contents)**

---

## <a name="glossary"></a> 17. Glossary

This glossary covers unfamiliar terms from this FAQ, the [Cheat Sheet](CHEATSHEET.md), and the main [README](README.md), since all three documents share it.

**Jump to:** [A](#gl-a) · [B](#gl-b) · [C](#gl-c) · [D](#gl-d) · [E](#gl-e) · [F](#gl-f) · [G](#gl-g) · [I](#gl-i) · [J](#gl-j) · [L](#gl-l) · [M](#gl-m) · [N](#gl-n) · [O](#gl-o) · [P](#gl-p) · [Q](#gl-q) · [R](#gl-r) · [S](#gl-s) · [T](#gl-t) · [U](#gl-u) · [V](#gl-v) · [W](#gl-w)

### <a name="gl-a"></a>A

| Term | What it means |
|:---|:---|
| AdBlock-Fast | A lightweight, open-source ad blocker available as a browser extension and mobile app. One of the tools supporting the Adblock format. |
| Adblock format | One of the formats these lists come in. Looks like classic ad blocker filter rules and works with tools like Pi-hole, AdGuard, AdGuard Home, and uBlock Origin. |
| adblock-lean | A lightweight ad-blocking script built specifically for OpenWrt routers. It's one of the network-wide DNS blockers I point to for advanced home-networking setups, and it's also one of the tools behind the "Wildcard (Domains only)" format. |
| AdGuard / AdGuard Home / AdGuard DNS | Three different things with confusingly similar names. AdGuard is a browser extension or app that only protects that one browser or device. AdGuard Home is a separate DNS server you run yourself, often on something like a Raspberry Pi, protecting every device on your network at once. AdGuard DNS is neither: it's a hosted public DNS resolver you can point your devices at without running any server yourself, similar in role to ControlD, RethinkDNS, or DNSwarden. |
| Admin (network admin) | Whoever manages the DNS server or router setup and can manually unblock a domain if a blocklist accidentally breaks something. Some list versions assume you have one on hand, others are built so you don't need one. |
| AdNauseam | A browser extension built on uBlock Origin that blocks ads and also quietly clicks them in the background, so tracking profiles fill up with noise. Supports the Adblock format. |
| Allowlist (whitelist) | The opposite of a blocklist. Domains here always get through, even if a blocklist would otherwise catch them. To allowlist or unblock a domain means adding it to this exception list so it's no longer blocked. |

### <a name="gl-b"></a>B

| Term | What it means |
|:---|:---|
| Badware | Umbrella term for domains involved in anything harmful, from malware and scams to abusive hosting. It's used in list descriptions where several of those categories are meant at once and naming just one would be misleading, for example "ads, trackers, metrics, telemetry, and some badware" in the Light tier. |
| Blocklist (denylist) | A list of domains that get blocked so they can't load, usually to stop ads, trackers, or malware. |
| Blocklist Lookup | A web tool on the build mirror that checks one or more domains or IPv4 addresses against every published list and shows which lists block them, and with which rule. Follows CNAME chains and understands wildcard rules on parent domains. Handy for tracking down a false positive or confirming coverage before reporting a domain, see [section 13](#listlookup). |
| Blocky | An open-source, self-hosted DNS proxy and ad blocker that supports the Wildcard (Asterisk) format (v0.23 or newer) and, in older versions, the legacy Subdomains format. Aimed at users comfortable with more advanced, config-file-based setups. |
| Brave (aggressive mode) | The Brave browser only applies these lists when its shielding is set to aggressive blocking. On the default setting it ignores most third-party domain rules, which is why every format table specifies "aggressive mode only". |
| Browser content blocker | A browser extension or app that can block or modify individual web requests and page elements. Unlike DNS blocking, it can apply URL-specific rules, cosmetic filters, and site-specific exceptions. |

### <a name="gl-c"></a>C

| Term | What it means |
|:---|:---|
| C2 server (command-and-control server) | A server attackers use to remotely control malware already running on infected devices. Threat Intelligence Feeds specifically target the domains these servers rely on. |
| CAPTCHA | The "prove you're human" challenge some sites show before letting you through. Blocking location and IP trackers can make sites less certain about a visitor, which sometimes triggers extra CAPTCHAs, a known Ultimate side effect, see [section 2](#iptrackers). |
| Cisco Umbrella Top 1M | A ranking of the top 1 million domains by DNS query volume across Cisco's resolvers, published by Cisco. It does double duty here: it's one of the eight ranking sources the build uses, and it's the basis for the roughly 10,000-page set the lists were tested against while they were developed, checking that pages, navigation, images, and videos still work correctly. That was a benchmark run, not something that repeats with every build. |
| Cloudflare Radar / Netcraft / Spamhaus | Three threat-intelligence sources whose combined data feeds the Most Abused TLDs list: Cloudflare Radar tracks internet traffic and abuse trends, Netcraft specializes in phishing and fraud detection, and Spamhaus maintains reputation blocklists for spam and malware sources. Only the TLD names end up in the list, their statistics are never published. Not to be confused with the "Cloudflare" entry under "Top 1M list": Cloudflare publishes that popularity ranking through Radar too, but it's a separate dataset and isn't used for the TLD list. |
| CMP (Consent Management Platform/Provider) | The tech behind cookie consent pop-ups on websites, letting visitors choose what data a site can collect about them. Common examples include OneTrust, Cookiebot, and Usercentrics. |
| CNAME cloaking | A trick where a tracker is reached through a harmless looking subdomain of the site you're visiting, which then points on to the tracker's real domain via a CNAME record. It's designed to look first-party so it slips past blocking that only checks the name you requested. The Blocklist Lookup follows these chains for you, see [section 13](#listlookup). |
| CNAME optimization | A build step for the Multi tiers and their Mini variants that removes a domain from a list when it only points, via CNAME, to a target the same list already blocks, since blocking the target catches it anyway. It keeps the lists smaller, but it relies on the blocker following CNAME chains. Network-wide DNS filters usually do, most browser content blockers don't, see [section 12](#cname). |
| ControlD | A free and paid online DNS resolver service offering Light, Normal, Pro, Pro++, Ultimate, and TIF without your own DNS server. Some categories are covered by ControlD's own native lists instead, and a few lists ship as importable ControlD folders, see [section 9](#availablelists). |
| ControlD folder | A ControlD-specific feature for grouping custom rules into a reusable set you can apply across profiles. |
| Cosmetic filters | Browser-based filter rules that hide page elements visually (for example via CSS) rather than blocking a network request. A DNS resolver has no concept of page content, so it can't apply cosmetic filters at all, which is why they're never converted into DNS entries, see [section 11](#sources). |
| Crash/error tracker | Software development tools like Bugsnag, Crashlytics, Firebase, Instabug, and Sentry that apps use to automatically report crashes and bugs back to developers. They're a form of telemetry, so blocking them is a privacy feature, but the earliest tiers (Light, Normal) leave them unblocked to stay as compatible as possible. Pro is the first tier to block them. |
| Cryptojacking | When a website or app secretly uses your device's processing power to mine cryptocurrency in the background, usually without you noticing anything besides a slower device and a bigger power bill. |

### <a name="gl-d"></a>D

| Term | What it means |
|:---|:---|
| Defense-in-depth | A security strategy that layers multiple independent protections on top of each other, so if one layer fails, the others still catch the problem. These blocklists are meant to be one layer in that kind of setup, see [section 16](#licensing) and the repository's Disclaimer for how that plays out here. |
| Denyallow / domain modifier | A rule type in filter lists used to carve out exceptions from a blocking rule. These modifiers have a technical length limit, so you can't cram unlimited exceptions into one rule. That's why exclusion lists sometimes stay short on purpose. |
| DGA (Domain Generation Algorithm) | A technique malware uses to generate large numbers of random-looking domains on the fly, making them harder to block in advance. This project's DGA lists come as three rolling windows (past 7, 14, and 30 days) that overlap rather than stack, so pick one instead of combining them, see [section 5](#listrelationships). The same data is also used inside the build to flag suspicious domains for review, see [section 11](#sources). |
| Direct Link Generator | A web tool on the build mirror that puts blocklist download links together for you: pick a source and a format, tick the lists you want, copy the finished URLs. It also greys out lists your chosen tier already covers and keeps you from combining lists that rule each other out, see [section 14](#linkgenerator). |
| Diversion | An ad-blocking and DNS add-on for Asuswrt-Merlin routers. Version 5 or newer reads the DNSMasq format, older versions the legacy Subdomains format. |
| DNS (Domain Name System) | The system that translates website names, like example.com, into the numeric IP addresses computers use to find each other. Every blocklist works by intercepting these translations for unwanted domains. |
| DNS rebind protection | A safeguard against DNS rebinding attacks, where an attacker tricks a public domain into suddenly pointing at a private, local IP address to sneak into your home network. Available for AdGuard, AdGuard Home, and AdGuard DNS. Some other DNS blockers already have their own version of this built in, so check before you add a separate list. |
| DNS resolver | The server that performs the DNS lookup for your device, sometimes also called a recursive resolver. AdGuard DNS, ControlD, RethinkDNS, and DNSwarden are all examples of resolvers that support these blocklists. |
| DNSCrypt (DNSCloak) | A protocol that authenticates and encrypts DNS traffic between a device and its resolver, distinct from DoH and DoT. DNSCloak and DNSCrypt (the client) are apps that implement it and are among the tools supporting the "Wildcard (Domains only)" format. |
| DNSMasq | A lightweight, widely used piece of software for DNS and DHCP, often running on routers or small home servers. One of the five formats these lists come in is built specifically for it. |
| DNSwarden | A free online DNS resolver service offering Light, Normal, Pro, Pro++, Ultimate, and TIF as ready-made DNS-over-HTTPS and DNS-over-TLS/QUIC endpoints, aimed at people who don't want to run their own DNS server. It doesn't support Bypass, DynDNS, Hoster, TLDs, Anti Piracy, Gambling, or NSFW, see [section 9](#availablelists). |
| Do53 | The classic, unencrypted way of doing DNS, over port 53. The name literally means "DNS over port 53", as opposed to encrypted options like DoH or DoT. |
| DoH / DoT (DNS-over-HTTPS / DNS-over-TLS) | Methods of encrypting DNS traffic so it can't be read or tampered with in transit. DoT typically runs over port 853, which is why some bypass lists recommend also blocking that port at the firewall. These encrypted methods can also bypass DNS-level blocklists by routing around your configured resolver, which is why a dedicated bypass list exists. |
| DoH3 / DoQ | Newer variants of encrypted DNS that run over QUIC instead of the older TCP-based connection, making lookups faster. Some DNS providers offer this as an extra connection option alongside regular DoH. |
| Domain check | An automated comment on Allowlist and Denylist requests in the issue tracker. It looks up the requested domains on the lists and, for allowlist requests and malware reports, also asks security DNS resolvers and threat intelligence services about them. It sets labels like `blocked-by-secure-dns` or `not-listed` and helps me review a request faster, the decision stays with me, see [section 15](#issuebots). |
| Domain database (maintained database) | The continuously updated internal dataset, currently around 45 million domains, that every published list is generated from. It combines evaluated upstream input with independently collected domains, my own domain sets, community reports, NRD and DGA threat data, and more than 24 months of Top 1M/10M ranking history, see [section 11](#sources). |
| Dynamic DNS (DynDNS) | A service that gives a constantly changing IP address (common with home internet connections) a fixed, memorable domain name. Frequently abused for phishing campaigns, which is why there's a dedicated blocklist for it. |

### <a name="gl-e"></a>E

| Term | What it means |
|:---|:---|
| eBlocker | A dedicated privacy hardware/software appliance for network-wide DNS blocking, listed alongside Pi-hole and AdGuard Home as one of the self-hosted options I recommend, and one of the tools supporting the Adblock format. |
| EDR (Endpoint Detection and Response) | A category of security software that watches individual devices for suspicious behavior and can respond automatically, more advanced than classic antivirus. Another extra protection layer these blocklists complement rather than replace. |
| Entropy / high-entropy | A measure of how random or unpredictable a string of characters looks. A domain like `xj4k9qz2.com` has high entropy, since there's no readable pattern to it, while a domain like `news-site.com` has low entropy. Malware-generated domains tend to be high-entropy, which is exactly what the DGA lists filter for. |

### <a name="gl-f"></a>F

| Term | What it means |
|:---|:---|
| False positive | A domain that gets mistakenly blocked even though it isn't harmful or unwanted, usually breaking a website or app feature. |
| Filter subscription | The setting in an ad blocker or DNS tool where you paste a blocklist's URL so the tool automatically downloads and keeps that list current, instead of you updating it by hand. |
| Fingerprinting | A tracking method that combines lots of small technical details about your device or browser to recognize you again, without needing a classic cookie. |
| Fork | A personal copy of a Git repository that keeps a link back to the original. Because this repository gets compressed and reinitialized every now and then, existing forks are invalidated when that happens, see [section 10](#mirrors). |
| FRITZ!Box | A popular line of German home routers (by AVM) with built-in DNS filtering support. Needs FRITZ!OS v8.40 or newer to use the "Wildcard (Domains only)" format from this project. |

### <a name="gl-g"></a>G

| Term | What it means |
|:---|:---|
| Ghostery | A free browser extension that blocks trackers and ads at the page level. One of the content blockers I recommend pairing with DNS-level blocking. |
| GPL-3.0 | The GNU General Public License, version 3, an open-source license that allows redistribution and modification of the licensed material, as long as any redistributed or modified version is also published under the same license terms. More on what that means for you in [section 16](#gplusecases). |

### <a name="gl-i"></a>I

| Term | What it means |
|:---|:---|
| IDS/IPS (Intrusion Detection/Prevention System) | Security tools that watch network traffic for attack patterns. An IDS just flags suspicious activity, an IPS can actively block it. Another example of the extra protection layers these blocklists don't replace on their own. |
| Inclusion Matrix | The table in the [Cheat Sheet](CHEATSHEET.md#inclusionmatrix) showing which lists a Multi tier already covers and how much of them, so you don't add a list your tier includes anyway. The main README carries the same matrix as a graphic. |
| InviZible Pro | An Android app that routes device traffic through Tor, DNSCrypt, and a purpose-built firewall for extra privacy. One of the tools supporting the "Wildcard (Domains only)" format. |
| IPv4 / IPv6 | Two versions of the internet protocol that hand out IP addresses. IPv4 uses the older, shorter-style addresses, IPv6 the newer, much longer ones. Some blocklists also ship as plain IP lists, since a domain could otherwise slip past a domain-only block by resolving over IPv6. |

### <a name="gl-j"></a>J

| Term | What it means |
|:---|:---|
| jsDelivr | A free content delivery network (CDN) that mirrors files straight from GitHub and npm onto a fast global server network. Links with @latest always point to the newest version of a file. Since jsDelivr caches everything, it keeps serving files even if GitHub is temporarily down, which is why I use jsDelivr links for some of the lists. |

### <a name="gl-l"></a>L

| Term | What it means |
|:---|:---|
| Legacy formats (Subdomains/Hosts) | Two older formats that moved into a separate [dns-blocklists-legacy](https://github.com/hagezi/dns-blocklists-legacy) repository. Subdomains works with older Blocky/Diversion versions, PersonalBlocklist, and pfBlockerNG; Hosts (plus a compressed variant) with AdAway, uMatrix, OpenSnitch, DNS66, NetGuard, and plain Linux hosts files. Only a limited set of lists exists in them, see [section 4](#formats). |
| List tiers (Light/Normal/Pro/Pro++/Ultimate) | The five main strictness levels these blocklists come in, from Light (barely any restrictions) up to Ultimate (blocks aggressively, including some popular trackers). Each step up means more blocking power but also a higher chance something you wanted breaks. |
| Little Snitch Mini | A lightweight macOS/iOS firewall app with a rule-count limit, so it only supports the smaller lists in this collection, see [section 4](#formats). |
| Location and IP trackers | Third-party services that sites load in your browser to look up a visitor's location from their IP address, usually for hidden analytics and ad targeting. Only Ultimate blocks them on purpose. That keeps the data away from those services but doesn't hide your IP from the site you're visiting, and it can cause wrong regional settings, extra CAPTCHAs, or reduced site functionality, see [section 2](#iptrackers). |

### <a name="gl-m"></a>M

| Term | What it means |
|:---|:---|
| Malware | Malicious software of all kinds (viruses, trojans, spyware, and so on) that infects a device, steals data, or lets someone else control it remotely. |
| Meta (META) | The company behind Facebook, Instagram, Messenger, and WhatsApp. Ultimate blocks some of its trackers, which limits Facebook and Messenger and affects a few WhatsApp features, see [section 2](#whatshouldiuse). |
| Metrics | Usage measurements a site or app collects about how its own service is being used, such as page views, load times, or click paths. Related to telemetry and analytics, and blocked from the Light tier upwards. |
| Mirror (repository mirror / build mirror) | An exact copy of the lists hosted elsewhere, as a backup in case the main source is unreachable. Two kinds exist here: repository mirrors (GitLab, Codeberg) that copy GitHub and publish one build a day, and the build mirror (hagezi-mirror.dnsbunker.org) that hangs off the build system directly and publishes every build, see [section 10](#mirrors). |
| mobileconfig (Apple configuration profile) | A settings file for iOS, iPadOS, and macOS that installs an encrypted DNS server with one tap, instead of entering the settings by hand. Several of the DNS services listed here provide one. |

### <a name="gl-n"></a>N

| Term | What it means |
|:---|:---|
| Native tracker | Trackers baked directly into devices, apps, or operating systems, think Amazon, Apple, Samsung, or Windows. They run quietly in the background collecting usage data, no matter which website you're visiting. Coverage builds up in four steps across the tiers, see [section 2](#whatshouldiuse). |
| Network-wide blocking | Blocking domains for every device on a network at once, phones, laptops, smart TVs, everything, typically by changing the DNS server for the whole router. The opposite of a browser-only blocker, which only protects the browser it's installed in. |
| Normalization (normalized rules) | The build step that turns an upstream filter rule into a plain, concrete domain name a DNS resolver can act on. Rules already naming a concrete domain are normalized directly; wildcard or regular-expression rules only if they can be safely matched against the Top 1M/10M ranking datasets first, see [section 11](#sources). |
| NRD (Newly Registered Domain) | A domain registered very recently, typically within the last 7 to 35 days. Threat actors like fresh domains because security tools haven't flagged them yet. This project's NRD lists come as five non-overlapping day-range files meant to be stacked, see [section 5](#listrelationships). The same data is also used inside the build to flag suspicious domains for review, see [section 11](#sources). |
| NSFW (Not Safe For Work) | The usual shorthand for adult content, the category the NSFW list blocks. Named after content you wouldn't want on screen at the office. |

### <a name="gl-o"></a>O

| Term | What it means |
|:---|:---|
| OpenWrt | An open-source, Linux-based firmware for routers, popular for advanced home-networking setups. adblock-lean, one of the network-wide DNS blockers I point to, is built specifically to run on OpenWrt. |
| OPNsense | An open-source firewall and routing platform that can apply the "Wildcard (Asterisk)" format directly, letting DNS blocking happen at the network's edge rather than on a separate device. |

### <a name="gl-p"></a>P

| Term | What it means |
|:---|:---|
| Parent-domain optimization | A build step for the size-optimized variants. If the smaller list carries subdomains of a domain that its full version blocks as a whole, it takes over that parent domain and drops the subdomains. The parent only ever comes from the full version of the same list, never from another tier, see [section 5](#parentoptimization). |
| Phishing | Scam attempts where fake websites or messages try to trick you into handing over passwords, banking details, or other sensitive info. |
| Pi-hole | A popular, free, open-source tool for running your own DNS server at home that blocks ads and trackers network-wide, commonly installed on a Raspberry Pi. |
| Preset DNS services | Free resolvers that ship these lists as a fixed combination rather than letting you pick individual versions: HaGeZi DNS (Pro + TIF, plus one TIF-only endpoint), DNSBUNKER.org and OpenBLD.net (Pro + TIF), Public RDNS (aggressive, family-safe), and RobinGroppe.de (Pro + TIF, plus the DNSBunker CTI list), see [section 9](#availablelists). |

### <a name="gl-q"></a>Q

| Term | What it means |
|:---|:---|
| Query log | A record most DNS tools keep of every domain lookup a device has made, showing which ones were allowed and which were blocked. Usually the fastest way to confirm whether a broken site is caused by a DNS block, and which domain is responsible, see [section 1](#quicksetup). |
| QUIC | A newer, UDP-based network protocol that sets up connections faster and encrypts them more efficiently than classic TCP. It's the foundation behind DoH3 and DoQ. |

### <a name="gl-r"></a>R

| Term | What it means |
|:---|:---|
| Referral domain | A domain used in affiliate or tracking links, commonly found on deal websites, in emails, and in search results. These typically only activate when a link is clicked, unlike ad domains, which load automatically. |
| Regular expression (regex) | A pattern language for matching text, used in some upstream filter rules and in the AdGuard format. A DNS resolver can't evaluate patterns, so such a rule only makes it into a list once it has been matched against real domains from the Top 1M/10M data and stored as plain domain names, see [section 11](#sources). |
| RethinkDNS | A free online DNS resolver service, also available as an Android/iOS app, offering Light, Normal, Pro, Pro++, Ultimate, TIF, Bypass, DynDNS, and Badware Hoster. It refreshes its copies only once a week, so it lags behind the source repository, see [section 9](#availablelists). |
| Root domain | The base part of a domain name without any subdomains, like `example.com` in `shop.example.com` or `cdn.example.com`. Some blocklists, like Badware Hoster, deliberately block at the root domain level, which means every subdomain underneath gets blocked too, including any legitimate ones hosted on the same provider. |
| RPZ (Response Policy Zone) | A DNS server feature (used by Bind, Knot, PowerDNS, and Unbound) that lets a resolver apply blocklists directly at the server level, instead of through a separate ad-blocking app. |

### <a name="gl-s"></a>S

| Term | What it means |
|:---|:---|
| Safesearch | A filter built into search engines that keeps explicit results out of the result list. It can only be enforced on engines that support it, which is why there's a list blocking the ones that don't. |
| Scam / fake shop | Fraudulent websites posing as fake online stores, bogus streaming sites, or hidden subscription traps, all designed to grab your money or your data. |
| Size-optimized variant (Mini / Medium) | A smaller cut of one specific list, for tools that choke on the full version. Light, Pro Mini, Pro++ Mini, Ultimate Mini, Gambling Medium, and Gambling Mini keep only domains that also appear in the Top 1M/10M data, so categories whose domains rarely rank there, like Fake, get much thinner in them. TIF Medium and TIF Mini work differently: they're built from a fixed selection of popular threat feeds and keep the full Fake list. All of them also take over parent domains from their full version where it blocks the whole domain, which keeps them compact. These are alternatives to their full list, never something you run alongside it, and each one belongs to exactly one list, see [section 5](#listrelationships). |
| Stamus Labs | A threat-research team whose data feeds this project's NRD and DGA (Newly Registered Domain / Domain Generation Algorithm) lists, and which is also used as a signal inside the build, see [section 11](#sources). They don't guarantee same-day updates, so the underlying data can occasionally lag by a few days. |
| Subdomain | The part in front of a domain, like `shop` in `shop.example.com`. Wildcard formats cover every subdomain of a listed domain automatically; the legacy formats have to spell each one out, which is why they always have gaps, see [section 4](#formats). |

### <a name="gl-t"></a>T

| Term | What it means |
|:---|:---|
| TechnitiumDNS | A free, open-source, self-hosted DNS server that supports the "Wildcard (Domains only)" format and is one of the network-wide options I recommend alongside Pi-hole and AdGuard Home. |
| Telemetry / analytics | Usage and diagnostic data an app, site, or device sends back to its maker in the background. Closely related to metrics, and blocked from the Light tier upwards. |
| TIF (Threat Intelligence Feeds) | A list built from security research sources that tracks domains actively known to be involved in malware, phishing, command-and-control servers, or other live threats. Worth adding on top of any tier, since none of the tiers include the full feed, see [section 2](#whatshouldiuse). Some TIF domains do get carried into the regular tiers during the build, which is why those tiers already cover part of the feed, see [section 11](#sources). |
| TLD (Top-Level Domain) | The last segment of a domain name, like .com, .net, or a country code like .de. Some TLDs, like .top, .shop, or .gdn, get abused for spam or scams way more often than others. |
| Top 1M list / Top 10M list | Rankings of the one million (or ten million) most popular domains on the internet, each measured its own way, for example by DNS queries, browser visits, links, or technology spend. They're used to identify domains with broad, observed use. Umbrella, Cloudflare, Tranco, Chrome, BuiltWith, Majestic, DomCop, and NetAPI each publish their own, and the build uses all eight as a selection signal. Their files, ranks, and scores are never published. Top 1M and Top 10M are usually named together as one combined ranking signal, see [section 11](#sources). The download links and licenses are in [Sources](sources.md#domain-rankings-and-reputation-data). |
| Tor | An anonymity network that routes traffic through several relays, which also routes it around your DNS filtering. That's why it's covered by the Bypass Full list alongside VPN and proxy services. |
| Tracker | Any domain whose job is to watch what you do, whether it belongs to an ad network, an analytics provider, or a device manufacturer. Blocking them is the main privacy purpose of these lists, and how far that blocking goes is what separates the tiers. |
| Tranco | A research-oriented ranking of the top million websites, built by averaging several other popularity rankings over a 30-day period, making it more stable and harder to manipulate than a single-source ranking. |

### <a name="gl-u"></a>U

| Term | What it means |
|:---|:---|
| uBlock Origin | A free, open-source ad and content blocker that runs as a browser extension. Works at the browser level, adding finer-grained filtering on top of a network-wide DNS blocklist. It can't load the full TIF list, see [section 4](#formats). |
| Upstream (upstream source / upstream blocklist) | An externally maintained blocklist, filter list, or security feed used as raw input, as opposed to data I maintain myself. Being listed as a source doesn't mean it's copied unchanged into a tier, see [section 11](#sources). |
| URL shortener | A service that turns a long link into a short one, like `example.com/x7Kq`. Handy, but it hides where a link leads, which is why a dedicated blocklist exists for high-security setups. |

### <a name="gl-v"></a>V

| Term | What it means |
|:---|:---|
| VPN/Tor/Proxy bypass | Techniques that reroute traffic outside the local network's normal DNS path, which can accidentally or deliberately skip past blocklists. |

### <a name="gl-w"></a>W

| Term | What it means |
|:---|:---|
| whotracks.me | A public research project cataloging tracker and privacy data gathered from real websites. The roughly 10,000-page set used to benchmark the lists during development is cross-referenced through its site list, so it and the Cisco Umbrella set refer to the same pages. |
| Wildcard (Asterisk) format | One of the two wildcard formats these lists come in. Each entry is written with a placeholder asterisk, like `*.example.com`, so a single line covers the domain and all its subdomains without listing them one by one. Used by tools like Blocky, Nebulo, NetDuma, OPNsense, and YogaDNS. |
| Wildcard (Domains only) format | The other wildcard format. Each entry is just the plain domain name, like `example.com`, with no asterisk, since these tools already treat a listed domain as covering all its subdomains automatically. Used by tools like DNSCloak, DNSCrypt, FRITZ!Box, TechnitiumDNS, adblock-lean, PersonalDNSfilter, and InviZible Pro. |

**[Back to top](#table-of-contents)**
