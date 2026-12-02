/* Arjuna study squad: three original anime-style mascots, one per subject. */
(function () {
    var EYE = function (x, iris) {
        return '<g class="mc-eye"><ellipse cx="' + x + '" cy="66" rx="6.5" ry="8.5" fill="#2B2347"/><ellipse cx="' + x + '" cy="68" rx="4.2" ry="5.4" fill="' + iris + '"/><circle cx="' + (x + 2.6) + '" cy="62.6" r="2.6" fill="#fff"/><circle cx="' + (x - 2) + '" cy="70" r="1.3" fill="#fff"/></g>';
    };
    var FACE = function (iris, mouth) {
        return '<circle cx="60" cy="62" r="33" fill="#FFE3D3"/>' + '<ellipse cx="38" cy="77" rx="5" ry="2.6" fill="#FF9DB5" opacity=".55"/><ellipse cx="82" cy="77" rx="5" ry="2.6" fill="#FF9DB5" opacity=".55"/>' + EYE(47, iris) + EYE(73, iris) + (mouth || '<path d="M55 80 Q60 85 65 80" stroke="#B2554B" stroke-width="1.8" fill="none" stroke-linecap="round"/>');
    };
    var wrap = function (inner, label) { return '<svg class="mascot" viewBox="0 0 120 140" role="img" aria-label="' + label + '"><g class="mc-float">' + inner + '</g></svg>'; };

    var phy = wrap(
        '<ellipse cx="26" cy="80" rx="12" ry="27" transform="rotate(18 26 80)" fill="#4FC3FF"/><ellipse cx="94" cy="80" rx="12" ry="27" transform="rotate(-18 94 80)" fill="#4FC3FF"/>' +
        '<path d="M34 104 Q60 94 86 104 L92 140 H28 Z" fill="#fff"/><path d="M50 100 L60 114 L70 100 Z" fill="#4FC3FF"/>' +
        FACE('#4FC3FF') + '<path d="M27 60 Q28 26 60 25 Q92 26 93 60 Q86 44 76 46 Q70 36 60 46 Q50 36 44 46 Q34 44 27 60Z" fill="#4FC3FF"/>' +
        '<polygon points="84,30 92,30 88,38 94,38 82,52 85,42 79,42" fill="#FFD84D"/>' +
        '<g class="mc-spin" transform="translate(98 24)"><g fill="none" stroke="#4FC3FF" stroke-width="1.6"><ellipse rx="15" ry="5.5"/><ellipse rx="15" ry="5.5" transform="rotate(60)"/><ellipse rx="15" ry="5.5" transform="rotate(120)"/></g><circle r="3.2" fill="#FFD84D"/></g>', 'Physics mascot Rin');

    var chem = wrap(
        '<ellipse cx="60" cy="52" rx="36" ry="30" fill="#FF7EB6"/>' +
        '<path d="M34 104 Q60 94 86 104 L92 140 H28 Z" fill="#fff"/><path d="M50 100 L60 114 L70 100 Z" fill="#FF7EB6"/>' +
        FACE('#C86BFF', '<path d="M54 79 Q60 89 66 79 Z" fill="#C74B63"/>') +
        '<path d="M26 62 Q24 28 60 24 Q96 28 94 62 L88 44 L80 56 L72 40 L62 54 L52 40 L44 56 L34 44 Z" fill="#FF7EB6"/>' +
        '<ellipse cx="46" cy="38" rx="9" ry="7" fill="#8FE3FF" opacity=".85" stroke="#FFC247" stroke-width="3"/><ellipse cx="74" cy="38" rx="9" ry="7" fill="#8FE3FF" opacity=".85" stroke="#FFC247" stroke-width="3"/><path d="M55 38 H65" stroke="#FFC247" stroke-width="3"/>' +
        '<path d="M86 94 H98 L97 106 L106 124 Q108 131 101 131 H83 Q76 131 79 124 L87 106 Z" fill="#fff" fill-opacity=".8" stroke="#FF7EB6" stroke-width="1.6"/><path d="M80 120 H105 L106 124 Q108 131 101 131 H83 Q76 131 79 124Z" fill="#7CFFB2"/>' +
        '<circle class="mc-bub" cx="90" cy="118" r="2.2" fill="#fff"/><circle class="mc-bub" style="animation-delay:.8s" cx="97" cy="120" r="1.8" fill="#fff"/><circle class="mc-bub" style="animation-delay:1.5s" cx="93" cy="116" r="1.5" fill="#fff"/>', 'Chemistry mascot Kai');

    var math = wrap(
        '<path d="M24 56 Q24 22 60 22 Q96 22 96 56 L98 92 Q98 100 90 100 L88 70 H32 L30 100 Q22 100 22 92 Z" fill="#FFC247"/>' +
        '<path d="M34 104 Q60 94 86 104 L92 140 H28 Z" fill="#3A2F8F"/><path d="M52 104 L60 109 L52 115 Z M68 104 L60 109 L68 115 Z" fill="#FF7EB6"/><circle cx="60" cy="109" r="2.4" fill="#FF7EB6"/>' +
        FACE('#7A5CFF') + '<path d="M27 56 Q30 28 60 27 Q90 28 93 56 Q80 46 60 48 Q40 46 27 56Z" fill="#FFC247"/>' +
        '<g fill="rgba(255,255,255,.18)" stroke="#6B5BFF" stroke-width="2.4"><circle cx="47" cy="66" r="10.5"/><circle cx="73" cy="66" r="10.5"/></g><path d="M57.5 66 H62.5" stroke="#6B5BFF" stroke-width="2.4"/>' +
        '<text class="mc-pulse" x="98" y="40" font-size="28" font-weight="800" fill="#FFC247" text-anchor="middle" font-family="Georgia,serif">\u03C0</text><text class="mc-pulse" style="animation-delay:.7s" x="16" y="48" font-size="22" font-weight="800" fill="#FF7EB6" text-anchor="middle" font-family="Georgia,serif">\u222B</text>', 'Maths mascot Mei');

    window.ArjunaMascots = { phy: phy, chem: chem, math: math };
})();
