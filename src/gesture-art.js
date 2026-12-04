const poses = {
  rest: {
    arm: 'M190 101 Q203 116 204 139 Q206 158 210 178',
    sleeve: 'M190 101 Q203 116 204 139',
    hand: [210, 178]
  },
  shoulder: {
    raised: {
      arm: 'M190 101 Q199 123 186 143 Q172 137 158 119',
      sleeve: 'M190 101 Q199 123 186 143',
      hand: [158, 119]
    },
    contact: {
      arm: 'M190 101 Q191 123 174 135 Q153 124 130 102',
      sleeve: 'M190 101 Q191 123 174 135',
      hand: [130, 102]
    },
    route: 'M216 161 Q216 116 146 103',
    arrow: 'M154 98 L145 103 L153 109'
  },
  head: {
    raised: {
      arm: 'M190 101 Q205 112 210 127 Q221 111 224 92',
      sleeve: 'M190 101 Q205 112 210 127',
      hand: [224, 92]
    },
    contact: {
      arm: 'M190 101 Q209 91 215 67 Q192 48 167 43',
      sleeve: 'M190 101 Q209 91 215 67',
      hand: [167, 43]
    },
    route: 'M227 132 Q257 57 181 42',
    arrow: 'M189 39 L180 42 L186 49'
  }
};

const gestureDuration = 3.1;
const cycleDuration = 1.14;
const contactOffset = .47;
export const gestureContacts = Array.from({ length: 3 }, (_, index) => index * cycleDuration + contactOffset);

function gestureFrames({ raised, contact }) {
  const frames = [[0, poses.rest]];
  gestureContacts.forEach((contactTime, index) => {
    const start = index * cycleDuration;
    frames.push([start + .22, raised], [contactTime, contact], [start + .61, contact]);
    if (index < gestureContacts.length - 1) {
      frames.push([start + .82, raised], [start + cycleDuration, poses.rest]);
    }
  });
  frames.push([gestureDuration, contact]);
  return frames;
}

function arm(pose, frames = []) {
  const keyTimes = frames.map(([time]) => (time / gestureDuration).toFixed(4)).join('; ');
  const animate = (attribute, valueAt) => frames.length
    ? `<animate attributeName="${attribute}" dur="${gestureDuration}s" keyTimes="${keyTimes}"
        values="${frames.map(([, frame]) => valueAt(frame)).join('; ')}" fill="freeze"/>`
    : '';

  return `
    <path d="${pose.arm}" stroke="#102b50" stroke-width="24">
      ${animate('d', frame => frame.arm)}
    </path>
    <path d="${pose.arm}" stroke="url(#skin)" stroke-width="19">
      ${animate('d', frame => frame.arm)}
    </path>
    <path d="${pose.sleeve}" stroke="url(#shirt)" stroke-width="21">
      ${animate('d', frame => frame.sleeve)}
    </path>
    <circle cx="${pose.hand[0]}" cy="${pose.hand[1]}" r="9" fill="url(#hand)" stroke="#642d50" stroke-width="2">
      ${animate('cx', frame => frame.hand[0])}
      ${animate('cy', frame => frame.hand[1])}
    </circle>`;
}

export function gestureArt(step, reducedMotion) {
  const usesRightHand = step < 2;
  const motion = step % 2 === 0 ? poses.shoulder : poses.head;
  const [targetX, targetY] = motion.contact.hand;
  const mirror = 'translate(320 0) scale(-1 1)';
  const moving = usesRightHand ? '' : mirror;
  const resting = usesRightHand ? mirror : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 210" aria-hidden="true">
    <defs>
      <radialGradient id="halo" cx="42%" cy="30%" r="74%">
        <stop stop-color="#527db7"/><stop offset=".57" stop-color="#284d86"/><stop offset="1" stop-color="#172f58"/>
      </radialGradient>
      <linearGradient id="shirt" x2="86%" y2="100%">
        <stop stop-color="#b0d3f7"/><stop offset=".52" stop-color="#739bd1"/><stop offset="1" stop-color="#456ca8"/>
      </linearGradient>
      <linearGradient id="skin" x2="72%" y2="100%">
        <stop stop-color="#ffe1cf"/><stop offset=".56" stop-color="#dfaaa5"/><stop offset="1" stop-color="#ac7186"/>
      </linearGradient>
      <linearGradient id="hair" x2="100%" y2="100%">
        <stop stop-color="#514764"/><stop offset="1" stop-color="#272741"/>
      </linearGradient>
      <radialGradient id="hand" cx="34%" cy="29%" r="75%">
        <stop stop-color="#ffeaf5"/><stop offset=".58" stop-color="#f7bcd3"/><stop offset="1" stop-color="#d888aa"/>
      </radialGradient>
      <radialGradient id="target">
        <stop stop-color="#ffd6e8" stop-opacity=".43"/><stop offset="1" stop-color="#f58eb7" stop-opacity=".12"/>
      </radialGradient>
    </defs>
    <ellipse cx="160" cy="110" rx="79" ry="87" fill="url(#halo)"/>
    <path d="M129 89 Q139 86 149 85 L149 76 H171 V85 Q180 86 191 89
      Q197 90 203 102 L191 122 L189 177 Q160 188 131 177 L129 122 L117 102 Q123 90 129 89Z"
      fill="url(#shirt)" stroke="#102b50" stroke-width="3"/>
    <path d="M147 85 Q160 101 173 85" fill="none" stroke="#c8daf3" stroke-width="2"/>
    <ellipse cx="160" cy="59" rx="23" ry="29" fill="url(#skin)" stroke="#102b50" stroke-width="3"/>
    <path d="M138 57 Q135 30 159 29 Q182 30 182 57 Q169 51 159 43 Q152 52 138 57Z" fill="url(#hair)"/>
    <circle cx="151" cy="61" r="1.7" fill="#34324d"/>
    <circle cx="169" cy="61" r="1.7" fill="#34324d"/>
    <path d="M155 73 Q160 76 165 73" fill="none" stroke="#774a52" stroke-width="1.6" stroke-linecap="round"/>

    <g fill="none" stroke-linecap="round" stroke-linejoin="round">
      <g transform="${resting}" opacity=".68">
        <path d="${poses.rest.arm}" stroke="#102b50" stroke-width="23"/>
        <path d="${poses.rest.arm}" stroke="url(#skin)" stroke-width="18"/>
        <path d="${poses.rest.sleeve}" stroke="url(#shirt)" stroke-width="20"/>
      </g>
      <g transform="${moving}">
        <path d="${motion.route}" stroke="#f5a9c5" stroke-width="2" stroke-dasharray="4 6" opacity=".8"/>
        <path d="${motion.arrow}" stroke="#f5a9c5" stroke-width="2"/>
        <circle cx="${targetX}" cy="${targetY}" r="15" fill="url(#target)" stroke="#f5a9c5" stroke-width="2"/>
        ${reducedMotion ? arm(motion.contact) : arm(poses.rest, gestureFrames(motion))}
      </g>
    </g>
    <g font-family="system-ui, sans-serif" font-weight="650" font-size="12" text-anchor="middle">
      <text x="53" y="193" fill="${usesRightHand ? '#d1dff2' : '#f7bcd3'}">Sua esquerda</text>
      <text x="267" y="193" fill="${usesRightHand ? '#f7bcd3' : '#d1dff2'}">Sua direita</text>
    </g>
  </svg>`;
}
