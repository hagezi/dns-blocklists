# Sources

These are the external sources currently used as **input** for building the blocklists.

**None of them is copied over one to one.** Every entry is evaluated in context and then normalized, categorized, assigned to a tier, or dropped, and a lot of what ends up in the published lists comes from the project's own maintained data rather than from any source below. Being listed here means a source informs the build, not that its contents show up in a list. The full explanation is in the FAQ: [Where does the data come from, and how are the lists built?](FAQ.md#sources)

<a name="licenses"></a>
> [!IMPORTANT]
> **Licenses and commercial use**
>
> Every source has its own license, which you'll find in the source file or its repository.
>
> We went through all blocklist sources on this page in good faith and to the best of our knowledge, aiming to use only sources with a license compatible with [GPLv3](LICENSE), the license of this project. We checked the license each source states for itself, not what a source uses internally. For combined lists and aggregators, that means only their own license was checked, not the lists they pull in. Sometimes a license can't be determined at all.
>
> Licenses and terms can also change after we've looked at a source. The domain rankings and reputation data aren't blocklists. The build uses them to select and check entries, their files, ranks and scores are never published, and they have their own terms of use too. Their licenses are in the [rankings table](#domain-rankings-and-reputation-data).
>
> The names of sources and rankings belong to their owners. Being listed here doesn't mean a source is affiliated with this project or endorses it.
>
> If you're a company, ISP, VPN or DNS provider, security vendor or other organization, you have to make sure your use case is covered, by the GPLv3 for the lists themselves and by the terms of the upstream sources where they apply. This project can't grant rights to third-party data. The lists come without any warranty, as sections 15 and 16 of the GPLv3 spell out, and nothing here is legal advice.
>
> Please don't send permission requests here. The GPLv3 already says what you can do with the lists and what it asks of you in return, and the FAQ explains it in plain words: [What does the GPL-3.0 mean for my use case?](FAQ.md#gplusecases) Questions about a specific source can only be answered by that source.
>
> Reports are welcome, though. If you wrote a list that's used here and its license doesn't fit GPLv3, or you spot a source that doesn't fit, [open an issue](https://github.com/hagezi/dns-blocklists/issues) or email [support@hagezi.org](mailto:support@hagezi.org). We'll check it and remove the source if it really doesn't fit.

The grouping below is a rough guide to what each source mainly contributes. Plenty of them cover more than one category, so the group tells you the main purpose, not the only one.

---

### Ads and tracking, general

Broad ad and tracker lists that aren't tied to one country or language. These are the backbone of the Multi tiers.

```
https://adguardteam.github.io/AdGuardSDNSFilter/Filters/adguard_popup_filter.txt (GPL-3.0)
https://adguardteam.github.io/AdguardFilters/BaseFilter/sections/adservers.txt (GPL-3.0)
https://adguardteam.github.io/AdguardFilters/BaseFilter/sections/adservers_firstparty.txt (GPL-3.0)
https://adguardteam.github.io/AdguardFilters/MobileFilter/sections/adservers.txt (GPL-3.0)
https://codeberg.org/jcoscia/evasive-ads-blocklist/raw/branch/main/adcash.txt (CC0-1.0)
https://codeberg.org/rasping532/rasping532-filters/raw/branch/main/privacy/exact-domain-block.txt (MIT)
https://codeberg.org/xRuffKez/DNSBunker_DNSBL/raw/branch/main/01_ad.txt (GPL-3.0-or-later)
https://codeberg.org/xRuffKez/DNSBunker_DNSBL/raw/branch/main/05_popup.txt (GPL-3.0-or-later)
https://easylist-downloads.adblockplus.org/antiadblockfilters.txt (GPL-3.0-or-later / CC-BY-SA-3.0)
https://easylist-downloads.adblockplus.org/easylist.txt (GPL-3.0-or-later / CC-BY-SA-3.0)
https://easylist-downloads.adblockplus.org/easyprivacy.txt (GPL-3.0-or-later / CC-BY-SA-3.0)
https://gitlab.com/quidsup/notrack-annoyance-blocklist/-/raw/master/notrack-annoyance.txt (GPL-3.0)
https://gitlab.com/quidsup/notrack-blocklists/raw/master/notrack-blocklist.txt (GPL-3.0)
https://hostfiles.frogeye.fr/firstparty-trackers-hosts.txt (MIT)
https://pgl.yoyo.org/adservers/serverlist.php?hostformat=hosts&mimetype=plaintext&useip=0.0.0.0 (free-use)
https://raw.githubusercontent.com/AdguardTeam/AdguardFilters/master/SpywareFilter/sections/mobile.txt (GPL-3.0)
https://raw.githubusercontent.com/AdguardTeam/AdguardFilters/master/SpywareFilter/sections/specific.txt (GPL-3.0)
https://raw.githubusercontent.com/AdguardTeam/AdguardFilters/master/SpywareFilter/sections/tracking_servers.txt (GPL-3.0)
https://raw.githubusercontent.com/AdguardTeam/AdguardFilters/master/SpywareFilter/sections/tracking_servers_firstparty.txt (GPL-3.0)
https://raw.githubusercontent.com/AdguardTeam/FiltersRegistry/master/filters/filter_11_Mobile/filter.txt (GPL-3.0)
https://raw.githubusercontent.com/AdguardTeam/FiltersRegistry/master/filters/filter_14_Annoyances/filter.txt (GPL-3.0)
https://raw.githubusercontent.com/AdguardTeam/FiltersRegistry/master/filters/filter_18_Annoyances_Cookies/filter.txt (GPL-3.0)
https://raw.githubusercontent.com/AdguardTeam/FiltersRegistry/master/filters/filter_19_Annoyances_Popups/filter.txt (GPL-3.0)
https://raw.githubusercontent.com/AdguardTeam/FiltersRegistry/master/filters/filter_20_Annoyances_MobileApp/filter.txt (GPL-3.0)
https://raw.githubusercontent.com/AdguardTeam/FiltersRegistry/master/filters/filter_21_Annoyances_Other/filter.txt (GPL-3.0)
https://raw.githubusercontent.com/AdguardTeam/FiltersRegistry/master/filters/filter_22_Annoyances_Widgets/filter.txt (GPL-3.0)
https://raw.githubusercontent.com/AdguardTeam/FiltersRegistry/master/filters/filter_2_Base/filter.txt (GPL-3.0)
https://raw.githubusercontent.com/AdguardTeam/FiltersRegistry/master/filters/filter_3_Spyware/filter.txt (GPL-3.0)
https://raw.githubusercontent.com/AdguardTeam/FiltersRegistry/master/filters/filter_4_Social/filter.txt (GPL-3.0)
https://raw.githubusercontent.com/AdguardTeam/cname-trackers/master/data/combined_disguised_ads_justdomains.txt (MIT)
https://raw.githubusercontent.com/AdguardTeam/cname-trackers/master/data/combined_disguised_microsites_justdomains.txt (MIT)
https://raw.githubusercontent.com/AdguardTeam/cname-trackers/master/data/combined_disguised_trackers_justdomains.txt (MIT)
https://raw.githubusercontent.com/LanikSJ/ubo-filters/main/filters/admaven-domains.txt (MIT)
https://raw.githubusercontent.com/LanikSJ/ubo-filters/main/filters/admeasures-domains.txt (MIT)
https://raw.githubusercontent.com/LanikSJ/ubo-filters/main/filters/bt-contentza-domains.txt (MIT)
https://raw.githubusercontent.com/LanikSJ/ubo-filters/main/filters/combined-filters.txt (MIT)
https://raw.githubusercontent.com/LanikSJ/ubo-filters/main/filters/cryptomining-domains.txt (MIT)
https://raw.githubusercontent.com/LanikSJ/ubo-filters/main/filters/fanboy-social-no-cosmetic.txt (GPL-3.0-or-later / CC-BY-SA-3.0)
https://raw.githubusercontent.com/LanikSJ/ubo-filters/main/filters/getadmiral-domains.txt (MIT)
https://raw.githubusercontent.com/LanikSJ/ubo-filters/main/filters/hilltopads-domains.txt (MIT)
https://raw.githubusercontent.com/LanikSJ/ubo-filters/main/filters/istripper-domains.txt (MIT)
https://raw.githubusercontent.com/LanikSJ/ubo-filters/main/filters/macupload-domains.txt (MIT)
https://raw.githubusercontent.com/LanikSJ/ubo-filters/main/filters/propellerads-domains.txt (MIT)
https://raw.githubusercontent.com/LanikSJ/ubo-filters/refs/heads/main/filters/adshield-domains.txt (MIT)
https://raw.githubusercontent.com/ShadowWhisperer/BlockLists/master/Lists/Ads (Unlicense)
https://raw.githubusercontent.com/ShadowWhisperer/BlockLists/master/Lists/Tracking (Unlicense)
https://raw.githubusercontent.com/ShadowWhisperer/BlockLists/master/Lists/Wild_Ads (Unlicense)
https://raw.githubusercontent.com/ShadowWhisperer/BlockLists/master/Lists/Wild_Tracking (Unlicense)
https://raw.githubusercontent.com/brave/adblock-lists/master/brave-lists/brave-firstparty-regional.txt (MPL-2.0)
https://raw.githubusercontent.com/brave/adblock-lists/master/brave-lists/brave-firstparty.txt (MPL-2.0)
https://raw.githubusercontent.com/brave/adblock-lists/master/brave-lists/brave-ios-specific.txt (MPL-2.0)
https://raw.githubusercontent.com/cbuijs/ut1/master/publicite/domains (CC-BY-SA-4.0)
https://raw.githubusercontent.com/easylist/easylist/master/easylist/easylist_adservers.txt (GPL-3.0-or-later / CC-BY-SA-3.0)
https://raw.githubusercontent.com/easylist/easylist/master/easylist/easylist_adservers_popup.txt (GPL-3.0-or-later / CC-BY-SA-3.0)
https://raw.githubusercontent.com/easylist/easylist/master/easylist/easylist_specific_block_popup.txt (GPL-3.0-or-later / CC-BY-SA-3.0)
https://raw.githubusercontent.com/easylist/easylist/master/easylist/easylist_thirdparty_popup.txt (GPL-3.0-or-later / CC-BY-SA-3.0)
https://raw.githubusercontent.com/easylist/easylist/master/easylist_adult/adult_adservers.txt (GPL-3.0-or-later / CC-BY-SA-3.0)
https://raw.githubusercontent.com/easylist/easylist/master/easylist_adult/adult_adservers_popup.txt (GPL-3.0-or-later / CC-BY-SA-3.0)
https://raw.githubusercontent.com/easylist/easylist/master/easylist_adult/adult_specific_block_popup.txt (GPL-3.0-or-later / CC-BY-SA-3.0)
https://raw.githubusercontent.com/easylist/easylist/master/easylist_adult/adult_thirdparty_popup.txt (GPL-3.0-or-later / CC-BY-SA-3.0)
https://raw.githubusercontent.com/easylist/easylist/master/easyprivacy/easyprivacy_specific.txt (GPL-3.0-or-later / CC-BY-SA-3.0)
https://raw.githubusercontent.com/easylist/easylist/master/easyprivacy/easyprivacy_specific_international.txt (GPL-3.0-or-later / CC-BY-SA-3.0)
https://raw.githubusercontent.com/easylist/easylist/master/easyprivacy/easyprivacy_thirdparty.txt (GPL-3.0-or-later / CC-BY-SA-3.0)
https://raw.githubusercontent.com/easylist/easylist/master/easyprivacy/easyprivacy_thirdparty_international.txt (GPL-3.0-or-later / CC-BY-SA-3.0)
https://raw.githubusercontent.com/easylist/easylist/master/easyprivacy/easyprivacy_trackingservers.txt (GPL-3.0-or-later / CC-BY-SA-3.0)
https://raw.githubusercontent.com/easylist/easylist/master/easyprivacy/easyprivacy_trackingservers_admiral.txt (GPL-3.0-or-later / CC-BY-SA-3.0)
https://raw.githubusercontent.com/easylist/easylist/master/easyprivacy/easyprivacy_trackingservers_general.txt (GPL-3.0-or-later / CC-BY-SA-3.0)
https://raw.githubusercontent.com/easylist/easylist/master/easyprivacy/easyprivacy_trackingservers_international.txt (GPL-3.0-or-later / CC-BY-SA-3.0)
https://raw.githubusercontent.com/easylist/easylist/master/easyprivacy/easyprivacy_trackingservers_mining.txt (GPL-3.0-or-later / CC-BY-SA-3.0)
https://raw.githubusercontent.com/kalabic/dns-blocklists-share/refs/heads/main/share/ad-shield.txt (GPL-3.0)
https://raw.githubusercontent.com/realodix/adblockid/main/dist/adblockid.adfl.txt (GPL-3.0)
https://raw.githubusercontent.com/uBlockOrigin/uAssets/master/filters/annoyances-cookies.txt (GPL-3.0)
https://raw.githubusercontent.com/uBlockOrigin/uAssets/master/filters/annoyances-others.txt (GPL-3.0)
https://raw.githubusercontent.com/uBlockOrigin/uAssets/master/filters/badware.txt (GPL-3.0)
https://raw.githubusercontent.com/uBlockOrigin/uAssets/master/filters/filters-2020.txt (GPL-3.0)
https://raw.githubusercontent.com/uBlockOrigin/uAssets/master/filters/filters-2021.txt (GPL-3.0)
https://raw.githubusercontent.com/uBlockOrigin/uAssets/master/filters/filters-2022.txt (GPL-3.0)
https://raw.githubusercontent.com/uBlockOrigin/uAssets/master/filters/filters-2023.txt (GPL-3.0)
https://raw.githubusercontent.com/uBlockOrigin/uAssets/master/filters/filters-2024.txt (GPL-3.0)
https://raw.githubusercontent.com/uBlockOrigin/uAssets/master/filters/filters-2025.txt (GPL-3.0)
https://raw.githubusercontent.com/uBlockOrigin/uAssets/master/filters/filters-2026.txt (GPL-3.0)
https://raw.githubusercontent.com/uBlockOrigin/uAssets/master/filters/filters-mobile.txt (GPL-3.0)
https://raw.githubusercontent.com/uBlockOrigin/uAssets/master/filters/filters.txt (GPL-3.0)
https://raw.githubusercontent.com/uBlockOrigin/uAssets/master/filters/privacy.txt (GPL-3.0)
https://raw.githubusercontent.com/uBlockOrigin/uAssets/master/filters/resource-abuse.txt (GPL-3.0)
https://raw.githubusercontent.com/uBlockOrigin/uAssets/master/filters/ubol-filters.txt (GPL-3.0)
https://raw.githubusercontent.com/ukrainianfilters/lists/main/annoyances/annoyances.txt (GPL-3.0)
```

### Ads and tracking, regional and language specific

Country and language specific lists. They're what makes the Multi tiers work outside the English-speaking web without you having to add a regional list yourself.

```
https://adguardteam.github.io/AdguardFilters/BaseFilter/sections/foreign.txt (GPL-3.0)
https://adguardteam.github.io/AdguardFilters/CyrillicFilters/Belarusian/sections/filter.txt (GPL-3.0)
https://adguardteam.github.io/AdguardFilters/CyrillicFilters/Bulgarian/sections/filter.txt (GPL-3.0)
https://adguardteam.github.io/AdguardFilters/CyrillicFilters/Kazakh/sections/filter.txt (GPL-3.0)
https://cdn.jsdelivr.net/gh/List-KR/List-KR@latest/filters-share/1st_domains.txt (GPL-3.0)
https://cdn.jsdelivr.net/gh/List-KR/List-KR@latest/filters-share/3rd_domains.txt (GPL-3.0)
https://cdn.jsdelivr.net/gh/geekdada/surge-list/domain-set/chinese-filter.txt (GPL-3.0)
https://cdn.jsdelivr.net/gh/hufilter/hufilter@gh-pages/hufilter-dns.txt (CC-BY-4.0)
https://cdn.jsdelivr.net/gh/hufilter/hufilter@gh-pages/hufilter.txt (CC-BY-4.0)
https://easydutch-ublockorigin.github.io/EasyDutch/EasyDutch.all.txt (GPL-3.0)
https://easylist-downloads.adblockplus.org/abpindo.txt (GPL-3.0)
https://easylist-downloads.adblockplus.org/easylistchina.txt (GPL-3.0-or-later / CC-BY-SA-3.0)
https://easylist-downloads.adblockplus.org/easylistczechslovak.txt (CC-BY-SA-4.0)
https://easylist-downloads.adblockplus.org/easylistdutch.txt (GPL-3.0-or-later / CC-BY-SA-3.0)
https://easylist-downloads.adblockplus.org/easylistgermany.txt (GPL-3.0-or-later / CC-BY-SA-3.0)
https://easylist-downloads.adblockplus.org/easylistitaly.txt (GPL-3.0-or-later / CC-BY-SA-3.0)
https://easylist-downloads.adblockplus.org/easylistlithuania.txt (GPL-3.0)
https://easylist-downloads.adblockplus.org/easylistpolish.txt (GPL-3.0-or-later / CC-BY-SA-3.0)
https://easylist-downloads.adblockplus.org/easylistportuguese.txt (GPL-3.0-or-later / CC-BY-SA-3.0)
https://easylist-downloads.adblockplus.org/easylistspanish.txt (GPL-3.0-or-later / CC-BY-SA-3.0)
https://easylist-downloads.adblockplus.org/indianlist.txt (GPL-3.0-or-later / CC-BY-SA-3.0)
https://easylist-downloads.adblockplus.org/israellist.txt (GPL-3.0-or-later / CC-BY-SA-3.0)
https://easylist-downloads.adblockplus.org/koreanlist.txt (GPL-3.0-or-later / CC-BY-SA-3.0)
https://easylist-downloads.adblockplus.org/latvianlist.txt (CC-BY-SA-4.0)
https://raw.githubusercontent.com/AdguardTeam/FiltersRegistry/master/filters/filter_13_Turkish/filter.txt (GPL-3.0)
https://raw.githubusercontent.com/AdguardTeam/FiltersRegistry/master/filters/filter_16_French/filter.txt (GPL-3.0)
https://raw.githubusercontent.com/AdguardTeam/FiltersRegistry/master/filters/filter_1_Russian/filter.txt (GPL-3.0)
https://raw.githubusercontent.com/AdguardTeam/FiltersRegistry/master/filters/filter_224_Chinese/filter.txt (GPL-3.0)
https://raw.githubusercontent.com/AdguardTeam/FiltersRegistry/master/filters/filter_23_Ukrainian/filter.txt (GPL-3.0)
https://raw.githubusercontent.com/AdguardTeam/FiltersRegistry/master/filters/filter_26_Italian/filter.txt (GPL-3.0)
https://raw.githubusercontent.com/AdguardTeam/FiltersRegistry/master/filters/filter_27_Polish/filter.txt (GPL-3.0)
https://raw.githubusercontent.com/AdguardTeam/FiltersRegistry/master/filters/filter_6_German/filter.txt (GPL-3.0)
https://raw.githubusercontent.com/AdguardTeam/FiltersRegistry/master/filters/filter_7_Japanese/filter.txt (GPL-3.0)
https://raw.githubusercontent.com/AdguardTeam/FiltersRegistry/master/filters/filter_8_Dutch/filter.txt (GPL-3.0)
https://raw.githubusercontent.com/AdguardTeam/FiltersRegistry/master/filters/filter_9_Spanish/filter.txt (GPL-3.0)
https://raw.githubusercontent.com/DandelionSprout/Swedish-List-for-Adblock-Plus/refs/heads/main/Swedish%20List%20for%20All-Nordic.txt (GPL-3.0)
https://raw.githubusercontent.com/DandelionSprout/adfilt/master/NorwegianExperimentalList%20alternate%20versions/NordicFiltersABP-Inclusion.txt (Dandelicence)
https://raw.githubusercontent.com/DandelionSprout/adfilt/master/NorwegianExperimentalList%20alternate%20versions/NordicFiltersAdGuardHome.txt (Dandelicence)
https://raw.githubusercontent.com/DandelionSprout/adfilt/master/SerboCroatianList.txt (Dandelicence)
https://raw.githubusercontent.com/DeepSpaceHarbor/Macedonian-adBlock-Filters/refs/heads/master/Filters (MIT)
https://raw.githubusercontent.com/EasyList-Lithuania/easylist_lithuania/master/easylistlithuania.txt (GPL-3.0)
https://raw.githubusercontent.com/FilteringDev/filterslists-KO/refs/heads/master/filterslists/adblocking/filters-share/1st_domains.txt (GPL-3.0)
https://raw.githubusercontent.com/FilteringDev/filterslists-KO/refs/heads/master/filterslists/adblocking/filters-share/3rd_domains.txt (GPL-3.0)
https://raw.githubusercontent.com/MasterKia/PersianBlocker/main/PersianBlockerTrackers-Hosts.txt (AGPL-3.0)
https://raw.githubusercontent.com/PersianBlocker/PersianBlocker/refs/heads/main/PersianBlockerAds.txt (AGPL-3.0)
https://raw.githubusercontent.com/PersianBlocker/PersianBlocker/refs/heads/main/PersianBlockerTrackers.txt (AGPL-3.0)
https://raw.githubusercontent.com/TG-Twilight/AWAvenue-Ads-Rule/main/AWAvenue-Ads-Rule.txt (GPL-3.0)
https://raw.githubusercontent.com/abpvn/abpvn/master/filter/abpvn.txt (GPL-3.0)
https://raw.githubusercontent.com/bigdargon/hostsVN/master/filters/adservers.txt (MIT)
https://raw.githubusercontent.com/bigdargon/hostsVN/master/option/hosts-VN (MIT)
https://raw.githubusercontent.com/brave/adblock-lists/master/brave-lists/brave-firstparty-regional.txt (MPL-2.0)
https://raw.githubusercontent.com/brave/adblock-lists/refs/heads/master/custom/is.txt (MPL-2.0)
https://raw.githubusercontent.com/cchevy/macedonian-pi-hole-blocklist/master/hosts.txt (free-use)
https://raw.githubusercontent.com/easylist-thailand/easylist-thailand/master/subscription/easylist-thailand.txt (Apache-2.0)
https://raw.githubusercontent.com/easylist/EasyListHebrew/master/EasyListHebrew.txt (GPL-3.0-or-later / CC-BY-SA-3.0)
https://raw.githubusercontent.com/finnish-easylist-addition/finnish-easylist-addition/gh-pages/Finland_adb.txt (Unlicense)
https://raw.githubusercontent.com/gioxx/xfiles/master/filtri.txt (GPL-3.0)
https://raw.githubusercontent.com/lassekongo83/Frellwits-filter-lists/master/Frellwits-Swedish-Hosts-File.txt (GPL-3.0)
https://raw.githubusercontent.com/omerdduran/turk-adfilter/main/turk-adfilter-lite.txt (GPL-3.0)
https://raw.githubusercontent.com/omerdduran/turk-adfilter/main/turk-adfilter.txt (GPL-3.0)
https://raw.githubusercontent.com/realodix/adblockid/main/dist/adblockid.adfl.txt (GPL-3.0)
https://raw.githubusercontent.com/remad0/TurkHosts404/refs/heads/main/dns-blocklists/adblock.txt (GPL-3.0)
https://raw.githubusercontent.com/symbuzzer/Turkish-Ad-Hosts/main/hosts (GPL-3.0)
https://raw.githubusercontent.com/tcptomato/ROad-Block/master/road-block-filters-light.txt (MIT)
https://raw.githubusercontent.com/ukrainianfilters/lists/main/ads/ads.txt (GPL-3.0)
https://raw.githubusercontent.com/ukrainianfilters/lists/main/annoyances/annoyances.txt (GPL-3.0)
https://raw.githubusercontent.com/ukrainianfilters/lists/main/combined/combined.txt (GPL-3.0)
https://raw.githubusercontent.com/ukrainianfilters/lists/main/privacy/privacy.txt (GPL-3.0)
https://raw.githubusercontent.com/yous/YousList/master/youslist.txt (CC-BY-4.0)
https://www.void.gr/kargig/void-gr-filters.txt (CC-BY-SA-4.0)
```

### Malware, phishing, scam, fake, spam, cryptojacking and threat intelligence

The main input for the Threat Intelligence Feeds (TIF) lists.

```
https://aptwatch.org/blocklists/aptw-apt-domains-plain.txt (Unlicense)
https://codeberg.org/xRuffKez/DNSBunker_DNSBL/raw/branch/main/02_mal.txt (GPL-3.0-or-later)
https://codeberg.org/xRuffKez/DNSBunker_DNSBL/raw/branch/main/03_scam.txt (GPL-3.0-or-later)
https://codeberg.org/xRuffKez/DNSBunker_DNSBL/raw/branch/main/04_fake.txt (GPL-3.0-or-later)
https://codeberg.org/xRuffKez/DNSBunker_DNSBL/raw/branch/main/06_phish.txt (GPL-3.0-or-later)
https://gitlab.com/quidsup/notrack-blocklists/raw/master/notrack-malware.txt (GPL-3.0)
https://hole.cert.pl/domains/v2/domains.txt (custom: CERT Polska Warning List data usage policy)
https://hosts.tweedge.net/malicious.txt (Apache-2.0)
https://idealism4261.github.io/phishing-blocklist/phishing.txt (MIT)
https://netapi.com/api2/?method=compromised&dataset_type=url (CC-BY-4.0)
https://netapi.com/api2/?method=compromised&dataset_type=url&sinkholes=0 (CC-BY-4.0)
https://opendata.sukl.cz/soubory/NELEGALNI_STRANKY/Nelegalni_stranky_LP.csv (custom: Czech open data (CZ Act 106/1999))
https://raw.githubusercontent.com/0xDanielLopez/TweetFeed/refs/heads/master/month.csv (CC0-1.0)
https://raw.githubusercontent.com/0xDanielLopez/TweetFeed/refs/heads/master/week.csv (CC0-1.0)
https://raw.githubusercontent.com/AssoEchap/stalkerware-indicators/master/generated/hosts (CC-BY-4.0)
https://raw.githubusercontent.com/DNSBunker/CTI/refs/heads/main/domains.txt (CC0-1.0)
https://raw.githubusercontent.com/DandelionSprout/adfilt/refs/heads/master/Alternate%20versions%20Anti-Malware%20List/AntiMalwareDomains.txt (Dandelicence)
https://raw.githubusercontent.com/Inkrex-dev/SI-CERT-PiHole/refs/heads/main/blocklist_domains.txt (MIT)
https://raw.githubusercontent.com/LanikSJ/ubo-filters/main/filters/cryptomining-domains.txt (MIT)
https://raw.githubusercontent.com/LanikSJ/ubo-filters/main/filters/malware-domains.txt (MIT)
https://raw.githubusercontent.com/MikhailKasimov/validin-phish-feed/ (MIT)
https://raw.githubusercontent.com/Neo23x0/signature-base/refs/heads/master/iocs/c2-iocs.txt (MIT)
https://raw.githubusercontent.com/PhishIndex/phishindex-blocklist/refs/heads/main/Data/Malicious%20Domains/txt/all_domains.txt (MIT)
https://raw.githubusercontent.com/Phishing-Database/Phishing.Database/master/phishing-domains-ACTIVE.txt (MIT)
https://raw.githubusercontent.com/Phishing-Database/phishing/refs/heads/master/additions/permanent/domains.list (MIT)
https://raw.githubusercontent.com/Phishing-Database/phishing/refs/heads/master/additions/permanent/domains.wildcard.list (MIT)
https://raw.githubusercontent.com/PolishFiltersTeam/KADhosts/master/KADomains.txt (CC-BY-SA-4.0)
https://raw.githubusercontent.com/ShadowWhisperer/BlockLists/master/Lists/Malware (Unlicense)
https://raw.githubusercontent.com/ShadowWhisperer/BlockLists/master/Lists/Risk (Unlicense)
https://raw.githubusercontent.com/ShadowWhisperer/BlockLists/master/Lists/Scam (Unlicense)
https://raw.githubusercontent.com/ShadowWhisperer/BlockLists/master/Lists/Typo (Unlicense)
https://raw.githubusercontent.com/ThioJoe/YT-Spam-Lists/refs/heads/main/SpamDomainsList.txt (MIT)
https://raw.githubusercontent.com/VortexisTV/Android-Proxy-Botnet-IOC-Scanner/refs/heads/main/app/src/main/assets/iocs.json (MIT)
https://raw.githubusercontent.com/Zaczero/pihole-phishtank/main/hosts.txt (MIT)
https://raw.githubusercontent.com/amitambekar510/Malicious-Domain-Threat-List/refs/heads/main/Blacklisted_Malicious_Domain_Repo.txt (MIT)
https://raw.githubusercontent.com/amitambekar510/Malicious-Domain-Threat-List/refs/heads/main/Blacklisted_Malicious_Domain_Repo_aa.txt (MIT)
https://raw.githubusercontent.com/bigdargon/hostsVN/master/extensions/threat/hosts (MIT)
https://raw.githubusercontent.com/black-fox-pl/blocklist/refs/heads/master/malware_blocklist.txt (GPL-3.0)
https://raw.githubusercontent.com/cbuijs/ut1/master/cryptojacking/domains (CC-BY-SA-4.0)
https://raw.githubusercontent.com/cbuijs/ut1/master/malware/domains (CC-BY-SA-4.0)
https://raw.githubusercontent.com/cbuijs/ut1/master/phishing/domains (CC-BY-SA-4.0)
https://raw.githubusercontent.com/cbuijs/ut1/master/stalkerware/domains (CC-BY-SA-4.0)
https://raw.githubusercontent.com/chainapsis/phishing-block-list/refs/heads/main/block-list.txt (Apache-2.0)
https://raw.githubusercontent.com/didikw/hashbd/refs/heads/main/jud0ll.txt (MIT)
https://raw.githubusercontent.com/durablenapkin/scamblocklist/master/hosts.txt (MIT)
https://raw.githubusercontent.com/elliotwutingfeng/GlobalAntiScamOrg-blocklist/main/global-anti-scam-org-scam-urls-pihole.txt (BSD-3-Clause)
https://raw.githubusercontent.com/elliotwutingfeng/USOM-Blocklists/refs/heads/main/urls_pihole.txt (BSD-3-Clause)
https://raw.githubusercontent.com/elliotwutingfeng/Ukrainian-EMA-blocklist/main/urls-pihole.txt (BSD-3-Clause)
https://raw.githubusercontent.com/ensmingera/infoblox-tif-blocklist/main/lists/infoblox-tif-domains.txt (MIT)
https://raw.githubusercontent.com/fmhy/FMHYFilterlist/main/filterlist-basic-abp.txt (GPL-3.0)
https://raw.githubusercontent.com/gorkemgun/sgb-blocklist/refs/heads/main/domains.txt (MIT)
https://raw.githubusercontent.com/hoshsadiq/adblock-nocoin-list/master/hosts.txt (MIT)
https://raw.githubusercontent.com/iam-py-test/my_filters_001/refs/heads/main/Alternative%20list%20formats/antimalware_domains_nopups.txt (CC0-1.0)
https://raw.githubusercontent.com/infobloxopen/threat-intelligence/refs/heads/main/indicators/combined.csv (CC-BY-4.0)
https://raw.githubusercontent.com/marco-acorte/antispam-it/main/antispam-it.txt (GPL-3.0)
https://raw.githubusercontent.com/matomo-org/referrer-spam-list/master/spammers.txt (Public Domain)
https://raw.githubusercontent.com/oo12/SMBBB/refs/heads/master/blocklist.txt (GPL-3.0)
https://raw.githubusercontent.com/phishdestroy/destroylist/main/community/blocklist.txt (MIT)
https://raw.githubusercontent.com/phishdestroy/destroylist/main/list.txt (MIT)
https://raw.githubusercontent.com/romainmarcoux/malicious-domains/refs/heads/main/full-domains-aa.txt (MIT)
https://raw.githubusercontent.com/romainmarcoux/malicious-domains/refs/heads/main/full-domains-ab.txt (MIT)
https://raw.githubusercontent.com/scamsniffer/scam-database/main/blacklist/domains.json (GPL-3.0)
https://raw.githubusercontent.com/spmedia/Crypto-Scam-and-Crypto-Phishing-Threat-Intel-Feed/refs/heads/main/detected_urls.txt (MIT)
https://raw.githubusercontent.com/uBlockOrigin/uAssets/master/filters/badware.txt (GPL-3.0)
https://raw.githubusercontent.com/umbette/adguard-ai-hunter/main/filters/threat_blacklist.txt (AGPL-3.0)
https://www.kushari.org/downloads/mal.txt (Use permitted)
https://www.szpi.gov.cz/ViewFile.aspx?docid=3000211 (custom: Czech open data (CZ Act 106/1999))
```

### Newly registered domains (NRD/DGA)

Base data for the separate NRD and DGA lists. It's also used as a signal inside the build, to flag suspicious new domains for review and to help decide which threat domains belong in the regular tiers, see the [FAQ](FAQ.md#sources). This is a subscription landing page, not a downloadable file, which is why it looks different from everything else here.

```
https://www.stamus-networks.com/stamus-labs/subscribe-to-threat-intel-feed (GPL-3.0)
```

### DoH, VPN, proxy, dynamic DNS, hoster

Feeds the DoH/VPN/Tor/Proxy Bypass lists, the Dynamic DNS list and the Badware Hoster list.

```
https://raw.githubusercontent.com/ShadowWhisperer/BlockLists/master/Lists/DNS (Unlicense)
https://raw.githubusercontent.com/ShadowWhisperer/BlockLists/master/Lists/Dynamic (Unlicense)
https://raw.githubusercontent.com/ShadowWhisperer/BlockLists/master/Lists/Free (Unlicense)
https://raw.githubusercontent.com/ShadowWhisperer/BlockLists/master/Lists/Tunnels (Unlicense)
https://raw.githubusercontent.com/ShadowWhisperer/BlockLists/master/Lists/Wild_Tunnel (Unlicense)
https://raw.githubusercontent.com/alexandrosmagos/dyn-dns-list/master/links.txt (Unlicense)
https://raw.githubusercontent.com/cbuijs/ut1/master/vpn/domains (CC-BY-SA-4.0)
https://raw.githubusercontent.com/clsfo/reflect4-blocklist/refs/heads/main/reflect4_domains.txt (CC0-1.0)
https://raw.githubusercontent.com/dibdot/DoH-IP-blocklists/master/doh-domains.txt (GPL-3.0)
https://raw.githubusercontent.com/iam-py-test/my_filters_001/main/antidynamicdns.txt (CC0-1.0)
https://raw.githubusercontent.com/jpgpi250/piholemanual/refs/heads/master/DOH/DOHadb.txt (CC0-1.0)
https://raw.githubusercontent.com/mthcht/dyn-dns-list/master/links.txt (Unlicense)
```

### Gambling

Feeds the Gambling list and its medium and mini versions.

```
https://raw.githubusercontent.com/ABPindo/indonesianadblockrules/refs/heads/master/src/adult/adult_thirdparty.txt (GPL-3.0)
https://raw.githubusercontent.com/ShadowWhisperer/BlockLists/master/Lists/Gambling (Unlicense)
https://raw.githubusercontent.com/Sinfonietta/hostfiles/master/gambling-hosts (MIT)
https://raw.githubusercontent.com/StevenBlack/hosts/master/alternates/gambling-only/hosts (MIT)
https://raw.githubusercontent.com/alexsannikov/adguardhome-filters/master/gambling.txt (MIT)
https://raw.githubusercontent.com/arfshl/anti-gambling-domains/refs/heads/main/domains.txt (BSD-3-Clause)
https://raw.githubusercontent.com/arkynx/blocklists/refs/heads/main/gambling-domains.txt (Use permitted)
https://raw.githubusercontent.com/bigdargon/hostsVN/master/extensions/gambling/hosts (MIT)
https://raw.githubusercontent.com/bigdargon/hostsVN/master/extensions/gambling/hosts-VN (MIT)
https://raw.githubusercontent.com/cbuijs/ut1/master/gambling/domains (CC-BY-SA-4.0)
https://raw.githubusercontent.com/elliotwutingfeng/ACMA-blocked-gambling-websites/main/urls-pihole.txt (BSD-3-Clause)
https://raw.githubusercontent.com/mtxadmin/ublock/master/hosts/_all_bets_are_off (MIT)
https://raw.githubusercontent.com/omerdduran/turk-adfilter/main/turk-adfilter-bahis.txt (GPL-3.0)
```

### Adult content

Feeds the NSFW list.

```
https://raw.githubusercontent.com/ShadowWhisperer/BlockLists/refs/heads/master/Lists/Adult (Unlicense)
https://raw.githubusercontent.com/ShadowWhisperer/BlockLists/refs/heads/master/Lists/Dating (Unlicense)
https://raw.githubusercontent.com/ShadowWhisperer/BlockLists/refs/heads/master/Lists/Shock (Unlicense)
```

### Piracy

Feeds the Anti Piracy list.

```
https://raw.githubusercontent.com/cbuijs/ut1/master/ddos/domains (CC-BY-SA-4.0)
https://raw.githubusercontent.com/cbuijs/ut1/master/warez/domains (CC-BY-SA-4.0)
https://raw.githubusercontent.com/pedro-nsy/nsy-dns-blocklist/main/lists/piracy-streaming.txt (MIT)
https://raw.githubusercontent.com/sakib-m/Pi-hole-Torrent-Blocklist/refs/heads/main/all-torrent-trackers.txt (MIT)
https://raw.githubusercontent.com/sakib-m/Pi-hole-Torrent-Blocklist/refs/heads/main/all-torrent-websites.txt (MIT)
```

### Other

Sources that cover several categories at once or don't map cleanly onto one of the groups above.

```
https://adguardteam.github.io/AdGuardSDNSFilter/Filters/filter.txt (GPL-3.0)
https://codeberg.org/rasping532/rasping532-filters/raw/branch/main/get-paid-to-tasks/exact-domain-block.txt (MIT)
https://filter.futa.gg/filter.txt (Apache-2.0)
https://filter.futa.gg/hosts.txt (Apache-2.0)
https://raw.githubusercontent.com/217heidai/adblockfilters/main/rules/adblockdnslite.txt (GPL-3.0)
https://raw.githubusercontent.com/8680/GOODBYEADS/master/data/rules/adblock.txt (MIT)
https://raw.githubusercontent.com/Cats-Team/AdRules/main/dns.txt (GPL-3.0)
https://raw.githubusercontent.com/CorleoneSalute/SHADOW-BLOCKER-BLOCKLIST/main/dist/aggressive/adblock/all.txt (MIT)
https://raw.githubusercontent.com/CorleoneSalute/SHADOW-BLOCKER-BLOCKLIST/main/dist/basic/adblock/all.txt (MIT)
https://raw.githubusercontent.com/CorleoneSalute/SHADOW-BLOCKER-BLOCKLIST/refs/heads/main/dist/aggressive/hosts/Retargeting-Specialist.txt (MIT)
https://raw.githubusercontent.com/NullAngst/Domain-Blocklists/main/Domain-Blocklist (CC0-1.0)
https://raw.githubusercontent.com/StevenBlack/hosts/master/hosts (MIT)
https://raw.githubusercontent.com/anudeepND/blacklist/master/adservers.txt (MIT)
https://raw.githubusercontent.com/badmojr/1Hosts/master/Lite/adblock.txt (MPL-2.0)
https://raw.githubusercontent.com/bigdargon/hostsvn/master/hosts (MIT)
https://raw.githubusercontent.com/hectorm/hmirror/refs/heads/master/data/molinero.dev/list.txt (MIT)
https://raw.githubusercontent.com/privacy-protection-tools/anti-ad/master/anti-ad-domains.txt (MIT)
https://raw.githubusercontent.com/sjhgvr/oisd/main/oisd_big.txt (GPL-3.0)
https://raw.githubusercontent.com/sjhgvr/oisd/main/oisd_small.txt (GPL-3.0)
```

### Domain rankings and reputation data

Not blocklists, but datasets the build uses to decide what belongs in a list.

**Top 1M/10M rankings** are the main selection signal for the Multi tiers and the basis for Light, Pro Mini, Pro++ Mini, Ultimate Mini, Gambling Medium, and Gambling Mini. They also make it possible to turn a wildcard or regular-expression rule into concrete domains safely, see the [FAQ](FAQ.md#sources).

The rankings never add a domain on their own. They decide which entries from the blocklist sources and our own data make it into a list, and when a wildcard or regex rule gets expanded, they only supply the matching names for a rule that's already there. Ranks, scores and the ranking files themselves never end up in the published lists or anywhere else in this repository. That's why we treat them as tools for the build rather than as sources whose content gets redistributed, so their licenses aren't held to the GPLv3 check the blocklist sources above go through. Their terms of use still apply to how the build uses them, and the build is run non-commercially. These eight are used:

| Ranking | Download | License |
|:--------|:---------|:--------|
| Umbrella | [top-1m.csv.zip](http://s3-us-west-1.amazonaws.com/umbrella-static/top-1m.csv.zip) | No license stated, free of charge |
| Cloudflare | [Cloudflare Radar top 1M](https://radar.cloudflare.com/charts/LargerTopDomainsTable/attachment?top=1000000) | [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/) |
| Tranco | [top-1m.csv.zip](https://tranco-list.eu/top-1m.csv.zip) | No license stated, built from other rankings with their own terms |
| Chrome | [current.csv.gz](https://raw.githubusercontent.com/zakird/crux-top-lists/main/data/global/current.csv.gz) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) (CrUX) |
| BuiltWith | [builtwith-top1m.zip](https://builtwith.com/dl/builtwith-top1m.zip) | No license stated, free to use, no resale |
| Majestic | [majestic_million.csv](https://downloads.majestic.com/majestic_million.csv) | [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/) |
| DomCop | [top10milliondomains.csv.zip](https://openpagerank.keywordseverywhere.com/downloads/top10milliondomains.csv.zip) | No license stated |
| NetAPI | [netapi_top1mln.csv](https://netapi.com/netapi_top1mln.csv) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |

> [!NOTE]
> NetAPI publishes both its ranking and its compromised domains feed (listed under malware and phishing above) under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Credit: [NetAPI Top 1 Million Websites](https://netapi.com/top-1-mln-websites/) and [NetAPI](https://netapi.com/).

The rest of this section isn't linked, since it's reputation data or a one-off benchmark set rather than a plain download:

- Reputation data from **Cloudflare Radar, Netcraft, and SpamHaus** decides which top-level domains end up on the Most Abused TLDs list. Only the TLD names themselves make it into the list, their scores, rankings and statistics are never published. Cloudflare Radar data is under [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/), Netcraft and SpamHaus don't state an open license for their TLD statistics.
- **whotracks.me** and the Cisco Umbrella ranking provide the roughly 10,000-page set the lists were tested against while they were developed, to check that normal browsing still works. That's a benchmark run, not a step in the regular build.
