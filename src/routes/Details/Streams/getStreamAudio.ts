// Copyright (C) 2017-2026 Smart code 203358507

// Addons do not expose audio tracks in a structured way, so they are read from the release name and
// the language flags. Languages which are only mentioned as subtitles are left out.

type StreamAudio = {
    languages: string[],
    multi: boolean,
};

type Language = {
    code: string,
    names: string[],
    // Three letter tags, matched as "ITA" or "Ita"
    tags?: string[],
    // Two letter tags, only matched in lists like "CZ/SK/EN"
    short?: string[],
    flags?: string[],
};

const LANGUAGES: Language[] = [
    { code: 'en', names: ['english'], tags: ['eng'], short: ['EN'], flags: ['GB', 'US', 'AU'] },
    { code: 'hi', names: ['hindi'], tags: ['hin'], short: ['HI'], flags: ['IN'] },
    { code: 'ta', names: ['tamil'], tags: ['tam'] },
    { code: 'te', names: ['telugu'], tags: ['tel'] },
    { code: 'ml', names: ['malayalam'], tags: ['mal'] },
    { code: 'kn', names: ['kannada'], tags: ['kan'] },
    { code: 'bn', names: ['bengali', 'bangla'], tags: ['ben'], flags: ['BD'] },
    { code: 'mr', names: ['marathi'] },
    { code: 'pa', names: ['punjabi'] },
    { code: 'gu', names: ['gujarati'] },
    { code: 'ur', names: ['urdu'], tags: ['urd'], flags: ['PK'] },
    { code: 'es', names: ['spanish', 'español', 'espanol', 'castellano', 'latino'], tags: ['spa', 'esp'], short: ['ES'], flags: ['ES', 'MX', 'AR'] },
    { code: 'pt', names: ['portuguese', 'português', 'portugues', 'dublado', 'pt-br'], tags: ['por'], short: ['PT'], flags: ['PT', 'BR'] },
    { code: 'fr', names: ['french', 'truefrench', 'vff', 'vfq', 'vfi', 'vf2'], tags: ['fre', 'fra'], short: ['FR'], flags: ['FR'] },
    { code: 'de', names: ['german', 'deutsch'], tags: ['ger', 'deu'], short: ['DE'], flags: ['DE'] },
    { code: 'it', names: ['italian', 'italiano'], tags: ['ita'], short: ['IT'], flags: ['IT'] },
    { code: 'ru', names: ['russian'], tags: ['rus'], short: ['RU'], flags: ['RU'] },
    { code: 'uk', names: ['ukrainian'], tags: ['ukr'], short: ['UA'], flags: ['UA'] },
    { code: 'pl', names: ['polish', 'lektor', 'pldub'], tags: ['pol'], short: ['PL'], flags: ['PL'] },
    { code: 'cs', names: ['czech'], tags: ['cze', 'ces'], short: ['CZ'], flags: ['CZ'] },
    { code: 'sk', names: ['slovak'], tags: ['slo', 'svk'], short: ['SK'], flags: ['SK'] },
    { code: 'hu', names: ['hungarian'], tags: ['hun'], short: ['HU'], flags: ['HU'] },
    { code: 'ro', names: ['romanian'], tags: ['ron', 'rum'], short: ['RO'], flags: ['RO'] },
    { code: 'bg', names: ['bulgarian'], tags: ['bul'], short: ['BG'], flags: ['BG'] },
    { code: 'sr', names: ['serbian'], tags: ['srp'], flags: ['RS'] },
    { code: 'hr', names: ['croatian'], tags: ['hrv'], short: ['HR'], flags: ['HR'] },
    { code: 'sl', names: ['slovenian'], tags: ['slv'], flags: ['SI'] },
    { code: 'el', names: ['greek'], tags: ['gre', 'ell'], short: ['GR'], flags: ['GR'] },
    { code: 'tr', names: ['turkish'], tags: ['tur'], short: ['TR'], flags: ['TR'] },
    { code: 'ar', names: ['arabic'], tags: ['ara'], short: ['AR'], flags: ['SA', 'AE', 'EG'] },
    { code: 'he', names: ['hebrew'], tags: ['heb'], flags: ['IL'] },
    { code: 'fa', names: ['persian', 'farsi'], tags: ['per', 'fas'], flags: ['IR'] },
    { code: 'ja', names: ['japanese'], tags: ['jpn', 'jap'], short: ['JP', 'JA'], flags: ['JP'] },
    { code: 'ko', names: ['korean'], tags: ['kor'], short: ['KR', 'KO'], flags: ['KR'] },
    { code: 'zh', names: ['chinese', 'mandarin', 'cantonese'], tags: ['chi', 'zho'], short: ['CN', 'ZH'], flags: ['CN', 'TW', 'HK'] },
    { code: 'th', names: ['thai'], tags: ['tha'], flags: ['TH'] },
    { code: 'vi', names: ['vietnamese'], tags: ['vie'], flags: ['VN'] },
    { code: 'id', names: ['indonesian'], tags: ['ind'], flags: ['ID'] },
    { code: 'ms', names: ['malay'], flags: ['MY'] },
    { code: 'nl', names: ['dutch'], tags: ['nld', 'dut'], short: ['NL'], flags: ['NL'] },
    { code: 'da', names: ['danish'], tags: ['dan'], short: ['DK'], flags: ['DK'] },
    { code: 'sv', names: ['swedish'], tags: ['swe'], short: ['SE'], flags: ['SE'] },
    { code: 'no', names: ['norwegian'], tags: ['nor'], short: ['NO'], flags: ['NO'] },
    { code: 'fi', names: ['finnish'], tags: ['fin'], short: ['FI'], flags: ['FI'] },
    { code: 'et', names: ['estonian'], tags: ['est'], flags: ['EE'] },
    { code: 'lv', names: ['latvian'], tags: ['lav'], flags: ['LV'] },
    { code: 'lt', names: ['lithuanian'], tags: ['lit'], flags: ['LT'] },
];

const INDIAN_LANGUAGES = ['hi', 'ta', 'te', 'ml', 'kn', 'bn', 'mr', 'pa', 'gu', 'ur'];

// Lowercase tags which are not words, "Dan" and "Fin" are names more often than languages
const LOWERCASE_TAGS = ['eng', 'ita', 'rus', 'ukr', 'jpn', 'kor', 'hin', 'fra', 'spa'];
const UPPERCASE_ONLY_TAGS = ['dan', 'fin', 'mal', 'ben', 'kan', 'per', 'ind', 'nor', 'est', 'lit', 'slo', 'tel', 'por'];

// A longer list of flags comes from the subtitles, unless the release is marked as multi audio
const MAX_AUDIO_FLAGS = 8;

const byWord = new Map<string, string>();
const byShort = new Map<string, string>();
const byFlag = new Map<string, string>();
LANGUAGES.forEach(({ code, names, tags = [], short = [], flags = [] }) => {
    [...names, ...tags].forEach((word) => byWord.set(word, code));
    short.forEach((tag) => byShort.set(tag, code));
    flags.forEach((flag) => byFlag.set(flag, code));
});
const allTags = new Set(LANGUAGES.flatMap(({ tags = [] }) => tags));

const WORD = `(?:${Array.from(byWord.keys()).sort((a, b) => b.length - a.length).join('|')})`;
const SEPARATOR = '[\\s._,+&/|-]';
const SUBTITLE = '(?:subs?|subbed|subtitles?|legendas?|legendado)';

const WORDS_REGEX = new RegExp(`(?<!\\p{L})(${WORD})(?=[Dd]ub|(?!\\p{L}))`, 'giu');
const ONLY_WORDS_REGEX = new RegExp(`^(?:${SEPARATOR}|${WORD}(?!\\p{L}))+$`, 'iu');
const SHORT_LIST_REGEX = /(?<![\p{L}\d])[A-Z]{2}(?:[/+|,][A-Z]{2})+(?![\p{L}\d])/gu;
const FLAG_REGEX = /[\u{1F1E6}-\u{1F1FF}]{2}/gu;
const SUBTITLE_REGEXES = [
    // Sub (Rus Eng), Subs: [Eng]
    new RegExp(`(?<!\\p{L})${SUBTITLE}[\\s._:]*[([][^)\\]]*[)\\]]`, 'giu'),
    // Sub Ita Eng, but not "Sub Hindi Dub"
    new RegExp(`(?<!\\p{L})${SUBTITLE}[\\s._:-]+${WORD}(?!\\p{L})(?:${SEPARATOR}+${WORD}(?!\\p{L}))*(?!${SEPARATOR}*dub)`, 'giu'),
    // Eng Subs, MultiSub, ESub
    new RegExp(`(?<!\\p{L})(?:${WORD}|multi|m|e)?${SEPARATOR}?${SUBTITLE}(?!\\p{L})`, 'giu'),
    // VOSTFR has the original audio with french subtitles
    /(?<!\p{L})(?:vostfr|subfrench)(?!\p{L})/giu,
];

// What comes before the year, the episode or the quality is the title, "The Italian Job" is not a language
const MARKER_REGEX = /(?<![\p{L}\d])(?:(?:19|20)\d{2}|s\d{1,2}(?:[\s.]?e\d*)?|\d{1,2}x\d{2}|\d{3,4}p|4k)(?![\p{L}\d])/iu;
const AUDIO_LINE_REGEX = /audio|dub|lang|[\u{1F50A}\u{1F3A7}\u{1F5E3}\u{1F30D}\u{1F30E}\u{1F30F}\u{1F310}]/iu;
const SUBTITLE_LINE_REGEX = /^\s*[\u{1F4AC}\u{1F4DD}]/u;
const MULTI_REGEX = /(?<!\p{L})(?:multi\d*|dual)(?!\p{L})/iu;
const DUB_REGEX = /(?<!\p{L})(?:dub|dubbed|mvo|dvo|avo)(?!\p{L})/iu;
const ORIGINAL_REGEX = /(?<!\p{L})original(?!\p{L})/iu;
const CYRILLIC_REGEX = /\p{Script=Cyrillic}/u;

const isLanguageWord = (word: string) => {
    const lowercase = word.toLowerCase();
    if (!allTags.has(lowercase) || word === word.toUpperCase()) {
        return true;
    }

    return word === lowercase ? LOWERCASE_TAGS.includes(lowercase) : !UPPERCASE_ONLY_TAGS.includes(lowercase);
};

const findWords = (text: string, strict: boolean) => {
    const words = (text.match(WORDS_REGEX) ?? [])
        .filter((word) => !strict || isLanguageWord(word))
        .map((word) => byWord.get(word.toLowerCase()) as string);
    const short = (text.match(SHORT_LIST_REGEX) ?? [])
        .map((list) => list.split(/[/+|,]/).map((tag) => byShort.get(tag)))
        .filter((codes): codes is string[] => codes.every((code) => code !== undefined))
        .flat();
    return [...words, ...short];
};

const toCountry = (flag: string) => {
    return Array.from(flag).map((char) => String.fromCharCode((char.codePointAt(0) as number) - 0x1F1E6 + 65)).join('');
};

const getReleaseInfo = (line: string) => {
    const marker = line.search(MARKER_REGEX);
    if (marker !== -1) {
        const brackets = line.slice(0, marker).match(/[([][^)\]]*[)\]]/g) ?? [];
        return [...brackets, line.slice(marker)].join(' ');
    }

    return AUDIO_LINE_REGEX.test(line) || ONLY_WORDS_REGEX.test(line) ? line : '';
};

const getStreamAudio = ({ name, description, behaviorHints }: Stream): StreamAudio => {
    const lines = [name, description, behaviorHints?.filename]
        .filter((text): text is string => typeof text === 'string')
        .flatMap((text) => text.split('\n'))
        .filter((line) => !SUBTITLE_LINE_REGEX.test(line));

    const named = new Set<string>();
    const subtitles = new Set<string>();
    const flagged = new Set<string>();
    let multi = false;
    lines.forEach((line) => {
        (line.match(FLAG_REGEX) ?? []).forEach((flag) => {
            const code = byFlag.get(toCountry(flag));
            if (code) {
                flagged.add(code);
            }
        });

        const info = SUBTITLE_REGEXES.reduce((text, regex) => text.replace(regex, (match) => {
            findWords(match, false).forEach((code) => subtitles.add(code));
            return ' | ';
        }), getReleaseInfo(line));
        findWords(info, true).forEach((code) => named.add(code));
        multi = multi || MULTI_REGEX.test(info);
    });

    const text = lines.join('\n');
    const russian = CYRILLIC_REGEX.test(text) && (flagged.has('ru') || DUB_REGEX.test(text));
    const languages = new Set(named);
    if (russian) {
        languages.add('ru');
    }

    if (flagged.size <= MAX_AUDIO_FLAGS || (multi && named.size === 0)) {
        flagged.forEach((code) => {
            // The indian flag is shared by all the languages of the country
            const duplicate = code === 'hi' && INDIAN_LANGUAGES.some((language) => named.has(language));
            const original = code === 'en' && ORIGINAL_REGEX.test(text);
            if (!duplicate && (original || !subtitles.has(code))) {
                languages.add(code);
            }
        });
    }

    return {
        languages: Array.from(languages),
        multi: multi || languages.size > 1,
    };
};

export type { StreamAudio };
export default getStreamAudio;
