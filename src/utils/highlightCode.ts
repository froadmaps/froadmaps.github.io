export type TokenType =
    | 'plain'
    | 'comment'
    | 'keyword'
    | 'string'
    | 'number'
    | 'function'
    | 'variable'
    | 'operator'
    | 'punctuation'
    | 'tag';

export interface CodeToken {
    type: TokenType;
    value: string;
}

interface Rule {
    type: TokenType;
    pattern: RegExp;
}

function tokenizeWithRules(code: string, rules: Rule[]): CodeToken[] {
    const tokens: CodeToken[] = [];
    let pos = 0;
    const len = code.length;

    const stickyRules = rules.map((r) => ({
        type: r.type,
        regex: new RegExp(
            r.pattern.source,
            r.pattern.flags.includes('y') ? r.pattern.flags : `${r.pattern.flags}y`,
        ),
    }));

    let plainStart = 0;

    const flushPlain = (end: number) => {
        if (end > plainStart) {
            tokens.push({ type: 'plain', value: code.slice(plainStart, end) });
        }
    };

    while (pos < len) {
        let matched = false;
        for (const rule of stickyRules) {
            rule.regex.lastIndex = pos;
            const match = rule.regex.exec(code);
            if (match && match[0].length > 0) {
                flushPlain(pos);
                tokens.push({ type: rule.type, value: match[0] });
                pos += match[0].length;
                plainStart = pos;
                matched = true;
                break;
            }
        }
        if (!matched) {
            pos += 1;
        }
    }

    flushPlain(len);
    return tokens;
}

const YAML_RULES: Rule[] = [
    { type: 'comment', pattern: /#[^\n]*/ },
    { type: 'tag', pattern: /^(?:---|\.\.\.)(?=\s|$)/m },
    { type: 'variable', pattern: /\{\{[\s\S]*?\}\}|\$\{\{[\s\S]*?\}\}/ },
    { type: 'string', pattern: /"(?:\\.|[^"\\])*"|'(?:''|[^'])*'/ },
    { type: 'tag', pattern: /[&*][A-Za-z_][\w-]*/ },
    {
        type: 'keyword',
        pattern:
            /(?:^|(?<=\n)|(?<=-\s))[ \t]*[A-Za-z0-9_.-]+(?=\s*:(?:\s|$))/m,
    },
    {
        type: 'number',
        pattern:
            /\b(?:true|false|null|yes|no|on|off)\b|\b\d+(?:\.\d+)?(?:[KMGTPE]i?|m|s|ms|h|d|%)?\b/i,
    },
    { type: 'operator', pattern: /[:|>]/ },
    { type: 'punctuation', pattern: /[[\]{},]/ },
];

const BASH_RULES: Rule[] = [
    { type: 'comment', pattern: /#[^\n]*/ },
    {
        type: 'string',
        pattern: /"(?:\\.|[^"\\])*"|'[^']*'|`(?:\\.|[^`\\])*`/,
    },
    {
        type: 'variable',
        pattern: /\$\{[^}]+\}|\$[A-Za-z_]\w*|\$[0-9@*#?$!-]/,
    },
    {
        type: 'keyword',
        pattern:
            /\b(?:if|then|else|elif|fi|for|in|do|done|while|until|case|esac|function|return|local|export|readonly|unset|set|trap|exit|shift|source|exec|eval)\b/,
    },
    {
        type: 'function',
        pattern:
            /\b(?:sudo|kubectl|helm|docker|podman|terraform|tofu|ansible|ansible-playbook|git|gh|curl|wget|jq|yq|awk|sed|grep|rg|find|xargs|ssh|scp|rsync|systemctl|journalctl|ip|ss|dig|nslookup|nc|openssl|chmod|chown|mkdir|rm|cp|mv|cat|head|tail|less|tee|tar|gzip|ps|top|htop|kill|df|du|free|lsblk|mount|umount|lsof|strace|tcpdump|nft|iptables|ufw|nginx|haproxy|vault|aws|gcloud|az|argocd|flux|kustomize|trivy|cosign|syft|echo|printf|read|test)\b/,
    },
    { type: 'variable', pattern: /(?<=\s)--?[A-Za-z0-9][A-Za-z0-9_-]*/ },
    { type: 'number', pattern: /\b\d+(?:\.\d+)?\b/ },
    { type: 'operator', pattern: /&&|\|\||>>|<<|2>&1|[|&;<>!=]=?/ },
    { type: 'punctuation', pattern: /[()[\]{}]/ },
];

const HCL_RULES: Rule[] = [
    { type: 'comment', pattern: /#[^\n]*|\/\/[^\n]*|\/\*[\s\S]*?\*\// },
    { type: 'string', pattern: /"(?:\\.|[^"\\])*"|<<-?(\w+)[\s\S]*?\n[ \t]*\1/ },
    {
        type: 'keyword',
        pattern:
            /\b(?:terraform|provider|resource|data|variable|output|locals|module|moved|import|removed|check|assert|lifecycle|dynamic|for_each|count|depends_on|validation|backend|required_providers|required_version|default_tags|for|in|if)\b/,
    },
    {
        type: 'tag',
        pattern: /\b(?:string|number|bool|list|map|set|object|tuple|any)\b/,
    },
    { type: 'number', pattern: /\b(?:true|false|null)\b|\b\d+(?:\.\d+)?\b/ },
    { type: 'function', pattern: /\b[a-z_]\w*(?=\s*\()/ },
    {
        type: 'variable',
        pattern: /\b(?:var|local|module|data|each|self|path|terraform)\.[A-Za-z0-9_.-]+/,
    },
    { type: 'operator', pattern: /=>|==|!=|<=|>=|&&|\|\||[=<>!?:+*/%-]/ },
    { type: 'punctuation', pattern: /[()[\]{},.]/ },
];

const JSON_RULES: Rule[] = [
    { type: 'comment', pattern: /\/\/[^\n]*|\/\*[\s\S]*?\*\// },
    { type: 'keyword', pattern: /"(?:\\.|[^"\\])*"(?=\s*:)/ },
    { type: 'string', pattern: /"(?:\\.|[^"\\])*"/ },
    {
        type: 'number',
        pattern: /\b(?:true|false|null)\b|-?\b\d+(?:\.\d+)?(?:[eE][+-]?\d+)?\b/,
    },
    { type: 'punctuation', pattern: /[[\]{}:,]/ },
];

const INI_RULES: Rule[] = [
    { type: 'comment', pattern: /[;#][^\n]*/ },
    { type: 'tag', pattern: /^\[[^\]]+\]/m },
    { type: 'string', pattern: /"(?:\\.|[^"\\])*"|'[^']*'/ },
    { type: 'keyword', pattern: /^[ \t]*[A-Za-z0-9_.-]+(?=\s*=)/m },
    { type: 'variable', pattern: /%[a-zA-Z%]|\$\{[^}]+\}|\$[A-Za-z_]\w*/ },
    { type: 'number', pattern: /\b(?:true|false|yes|no|on|off)\b|\b\d+(?:\.\d+)?[a-zA-Z%]*\b/i },
    { type: 'operator', pattern: /=/ },
];

const PYTHON_RULES: Rule[] = [
    { type: 'comment', pattern: /#[^\n]*/ },
    {
        type: 'string',
        pattern:
            /[furbFURB]{0,2}(?:"""[\s\S]*?"""|'''[\s\S]*?'''|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')/,
    },
    { type: 'tag', pattern: /@[A-Za-z_][\w.]*/ },
    {
        type: 'keyword',
        pattern:
            /\b(?:def|class|return|if|elif|else|for|while|break|continue|pass|import|from|as|with|try|except|finally|raise|yield|lambda|async|await|in|not|and|or|is|global|nonlocal|assert|del)\b/,
    },
    {
        type: 'number',
        pattern:
            /\b(?:True|False|None)\b|\b(?:0x[0-9a-fA-F]+|\d+(?:\.\d+)?(?:e[+-]?\d+)?)\b/,
    },
    { type: 'function', pattern: /\b[A-Za-z_]\w*(?=\s*\()/ },
    { type: 'operator', pattern: /==|!=|<=|>=|->|:=|[=<>!+\-*/%&|^~]/ },
    { type: 'punctuation', pattern: /[()[\]{}:,.]/ },
];

const DOCKERFILE_RULES: Rule[] = [
    { type: 'comment', pattern: /#[^\n]*/ },
    {
        type: 'keyword',
        pattern:
            /^[ \t]*(?:FROM|AS|RUN|CMD|LABEL|EXPOSE|ENV|ADD|COPY|ENTRYPOINT|VOLUME|USER|WORKDIR|ARG|ONBUILD|STOPSIGNAL|HEALTHCHECK|SHELL)\b/im,
    },
    { type: 'string', pattern: /"(?:\\.|[^"\\])*"|'[^']*'/ },
    { type: 'variable', pattern: /\$\{[^}]+\}|\$[A-Za-z_]\w*/ },
    { type: 'variable', pattern: /--[a-z0-9-]+(?:=[^\s]+)?/ },
    { type: 'number', pattern: /\b\d+(?:\.\d+)?(?:s|m|h)?\b/ },
    { type: 'operator', pattern: /&&|\|\||\\|[|=]/ },
    { type: 'punctuation', pattern: /[[\],]/ },
];

const NGINX_RULES: Rule[] = [
    { type: 'comment', pattern: /#[^\n]*/ },
    { type: 'string', pattern: /"(?:\\.|[^"\\])*"|'[^']*'/ },
    { type: 'variable', pattern: /\$[A-Za-z_]\w*/ },
    {
        type: 'tag',
        pattern:
            /\b(?:http|events|stream|server|location|upstream|map|geo|limit_req_zone|if)\b/,
    },
    {
        type: 'keyword',
        pattern:
            /^[ \t]*[a-z_][a-z0-9_]*(?=\s)/m,
    },
    {
        type: 'number',
        pattern: /\b(?:on|off)\b|\b\d+(?:\.\d+)?(?:k|m|g|ms|s|m|h|d)?\b/i,
    },
    { type: 'punctuation', pattern: /[{}();]/ },
];

const PROMQL_RULES: Rule[] = [
    { type: 'comment', pattern: /#[^\n]*/ },
    { type: 'string', pattern: /"(?:\\.|[^"\\])*"|'[^']*'|`[^`]*`/ },
    {
        type: 'function',
        pattern:
            /\b(?:sum|avg|min|max|count|stddev|stdvar|topk|bottomk|quantile|rate|irate|increase|histogram_quantile|avg_over_time|sum_over_time|max_over_time|min_over_time|count_over_time|absent|absent_over_time|changes|resets|delta|idelta|deriv|predict_linear|clamp_min|clamp_max|round|ceil|floor|label_replace|label_join|vector|scalar|sort|sort_desc)\b/,
    },
    {
        type: 'keyword',
        pattern:
            /\b(?:by|without|on|ignoring|group_left|group_right|bool|offset|and|or|unless)\b/,
    },
    { type: 'variable', pattern: /[a-zA-Z_][a-zA-Z0-9_]*(?=\s*(?:=~|!~|!=|=))/ },
    { type: 'tag', pattern: /\[[0-9]+[smhdwy](?::[0-9]+[smhdwy])?\]/ },
    { type: 'number', pattern: /\b\d+(?:\.\d+)?\b/ },
    { type: 'operator', pattern: /=~|!~|==|!=|<=|>=|[=<>+\-*/%^]/ },
    { type: 'punctuation', pattern: /[()[\]{},]/ },
];

const NFTABLES_RULES: Rule[] = [
    { type: 'comment', pattern: /#[^\n]*/ },
    { type: 'string', pattern: /"(?:\\.|[^"\\])*"/ },
    {
        type: 'tag',
        pattern: /\b(?:table|chain|set|map|flowtable|flush|ruleset|inet|ip|ip6|arp|bridge|netdev)\b/,
    },
    {
        type: 'keyword',
        pattern:
            /\b(?:type|hook|priority|policy|accept|drop|reject|return|jump|goto|counter|log|limit|rate|over|burst|ct|state|iif|oif|iifname|oifname|saddr|daddr|sport|dport|tcp|udp|icmp|icmpv6|flags|meta|l4proto|elements|define)\b/,
    },
    { type: 'variable', pattern: /\$[A-Za-z_]\w*|@[A-Za-z_]\w*/ },
    {
        type: 'number',
        pattern: /\b\d{1,3}(?:\.\d{1,3}){3}(?:\/\d{1,2})?\b|\b\d+(?:\/(?:second|minute|hour))?\b/,
    },
    { type: 'punctuation', pattern: /[{}[\](),;]/ },
];

const HAPROXY_RULES: Rule[] = [
    { type: 'comment', pattern: /#[^\n]*/ },
    { type: 'string', pattern: /"(?:\\.|[^"\\])*"|'[^']*'/ },
    {
        type: 'tag',
        pattern:
            /^[ \t]*(?:global|defaults|frontend|backend|listen|resolvers|peers|mailers|userlist)\b/m,
    },
    {
        type: 'keyword',
        pattern:
            /^[ \t]*(?:log|maxconn|stats|ssl-default-bind-options|ssl-default-bind-ciphers|mode|option|timeout|bind|default_backend|use_backend|acl|http-request|http-response|balance|server|stick-table|stick|tcp-request|tcp-check|http-check|retries|errorfile|ca-base|crt-base|user|group|daemon)\b/m,
    },
    {
        type: 'number',
        pattern:
            /\b\d{1,3}(?:\.\d{1,3}){3}(?::\d+)?\b|\b\d+(?:\.\d+)?(?:us|ms|s|m|h|d)?\b/,
    },
    { type: 'operator', pattern: /[!]/ },
];

const SQL_RULES: Rule[] = [
    { type: 'comment', pattern: /--[^\n]*|\/\*[\s\S]*?\*\// },
    { type: 'string', pattern: /'(?:''|[^'])*'|"(?:\\.|[^"\\])*"/ },
    {
        type: 'keyword',
        pattern:
            /\b(?:SELECT|FROM|WHERE|INSERT|INTO|VALUES|UPDATE|SET|DELETE|CREATE|ALTER|DROP|TABLE|INDEX|CONCURRENTLY|UNIQUE|ON|PRIMARY|KEY|FOREIGN|REFERENCES|JOIN|LEFT|RIGHT|INNER|OUTER|GROUP|BY|ORDER|ASC|DESC|LIMIT|OFFSET|HAVING|AS|AND|OR|NOT|IN|IS|NULL|EXISTS|BEGIN|COMMIT|ROLLBACK|TRANSACTION|EXPLAIN|ANALYZE|BUFFERS|VACUUM|REINDEX|GRANT|REVOKE|ROLE|USER|EXTENSION|IF|DEFAULT|CHECK|CONSTRAINT|RETURNING|WITH|UNION|ALL|DISTINCT|COUNT|SUM|AVG|MIN|MAX|CASE|WHEN|THEN|ELSE|END|SHOW|LOCK|NOWAIT|TIMEOUT)\b/i,
    },
    { type: 'number', pattern: /\b\d+(?:\.\d+)?\b/ },
    { type: 'function', pattern: /\b[A-Za-z_]\w*(?=\s*\()/ },
    { type: 'operator', pattern: /::|<>|!=|<=|>=|[=<>+\-*/%]/ },
    { type: 'punctuation', pattern: /[()[\]{},;.]/ },
];

const REGO_RULES: Rule[] = [
    { type: 'comment', pattern: /#[^\n]*/ },
    { type: 'string', pattern: /"(?:\\.|[^"\\])*"|`[^`]*`/ },
    {
        type: 'keyword',
        pattern:
            /\b(?:package|import|as|default|if|in|contains|every|some|not|else|with|true|false|null|input|data|deny|warn|allow)\b/,
    },
    { type: 'number', pattern: /\b\d+(?:\.\d+)?\b/ },
    { type: 'function', pattern: /\b[A-Za-z_]\w*(?=\s*\()/ },
    { type: 'operator', pattern: /:=|==|!=|<=|>=|[=<>+\-*/%]/ },
    { type: 'punctuation', pattern: /[()[\]{},;.]/ },
];

const GENERIC_RULES: Rule[] = [
    { type: 'comment', pattern: /#[^\n]*|\/\/[^\n]*|\/\*[\s\S]*?\*\// },
    { type: 'string', pattern: /"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`[^`]*`/ },
    {
        type: 'keyword',
        pattern:
            /\b(?:const|let|var|function|return|if|else|for|while|class|import|export|from|type|interface|async|await|try|catch|throw|new|true|false|null|undefined)\b/,
    },
    { type: 'number', pattern: /\b\d+(?:\.\d+)?\b/ },
    { type: 'function', pattern: /\b[A-Za-z_]\w*(?=\s*\()/ },
    { type: 'operator', pattern: /=>|==|!=|<=|>=|&&|\|\||[=<>!+\-*/%]/ },
    { type: 'punctuation', pattern: /[()[\]{}:;,.]/ },
];

export function highlightCode(code: string, language: string): CodeToken[] {
    const lang = language.trim().toLowerCase();

    if (lang === 'text' || lang === 'plain' || lang === 'txt') {
        return [{ type: 'plain', value: code }];
    }

    switch (lang) {
        case 'yaml':
        case 'yml':
            return tokenizeWithRules(code, YAML_RULES);
        case 'bash':
        case 'sh':
        case 'shell':
        case 'zsh':
            return tokenizeWithRules(code, BASH_RULES);
        case 'hcl':
        case 'terraform':
        case 'tf':
            return tokenizeWithRules(code, HCL_RULES);
        case 'json':
        case 'jsonc':
            return tokenizeWithRules(code, JSON_RULES);
        case 'ini':
        case 'toml':
        case 'systemd':
        case 'conf':
            return tokenizeWithRules(code, INI_RULES);
        case 'python':
        case 'py':
            return tokenizeWithRules(code, PYTHON_RULES);
        case 'dockerfile':
        case 'docker':
            return tokenizeWithRules(code, DOCKERFILE_RULES);
        case 'nginx':
            return tokenizeWithRules(code, NGINX_RULES);
        case 'promql':
            return tokenizeWithRules(code, PROMQL_RULES);
        case 'nftables':
        case 'nft':
            return tokenizeWithRules(code, NFTABLES_RULES);
        case 'haproxy':
            return tokenizeWithRules(code, HAPROXY_RULES);
        case 'sql':
        case 'postgres':
        case 'postgresql':
            return tokenizeWithRules(code, SQL_RULES);
        case 'rego':
            return tokenizeWithRules(code, REGO_RULES);
        default:
            return tokenizeWithRules(code, GENERIC_RULES);
    }
}
