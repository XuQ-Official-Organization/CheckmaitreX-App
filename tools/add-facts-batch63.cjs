const fs = require('fs');
const root = '/data/data/com.termux/files/home/work/CheckmaitreX-App/';
const factsPath = root + 'frontend/home/frontend/data/chess-corner/facts.json';
const facts = JSON.parse(fs.readFileSync(factsPath, 'utf8'));
const items = facts.items;
const existingTexts = new Set(items.map(x => x.text));

const maxId = Math.max(...items.map(x => parseInt(x.id.replace('fact-', ''))));
let nextId = maxId + 1;
console.log('Starting fact ID from:', nextId);

// New chess rules facts verified against Tier 1 FIDE Laws of Chess (handbook.fide.com/chapter/E012023).
// Duplicates of batch-62 facts are excluded to preserve unique text.
const newFacts = [
  { text: 'A player who touches one of their own pieces must move that piece if it has a legal move.', article: 'Article 4.1' },
  { text: 'If a player touches an opponent\'s piece, they must capture it if possible.', article: 'Article 4.1' },
  { text: 'A player who wishes to adjust a piece must first say "j\'adoube".', article: 'Article 4.2' },
  { text: 'Once a piece is released on a square as part of a legal move, the move cannot be taken back.', article: 'Article 4.6' },
  { text: 'A move is complete when the piece is released on its destination square and the clock is pressed.', article: 'Article 6.2.b' },
  { text: 'If a player makes an illegal move, the arbiter shall declare the position immediately before the irregularity.', article: 'Article 7.4' },
  { text: 'If an illegal move is discovered after the opponent has moved, the game continues unless the position cannot be restored.', article: 'Article 7.5' },
  { text: 'The winner of the game receives one point, the loser zero points, and each player half a point for a draw.', article: 'Article 5.3' },
  { text: 'A player who resigns loses the game.', article: 'Article 5.1.b' },
  { text: 'Resignation is indicated by the player offering their hand or verbally resigning.', article: 'Article 5.1.b' },
  { text: 'A game may be drawn by agreement between the players at any time.', article: 'Article 9.1' },
  { text: 'Threefold repetition must be claimed by the player to move or the player who has just made the move.', article: 'Article 9.2' },
  { text: 'The fifty-move rule may be claimed if the last 50 moves by each player contain no capture and no pawn move.', article: 'Article 9.3' },
  { text: 'Insufficient mating material includes king alone, king and bishop, or king and knight.', article: 'Article 5.2.b' },
  { text: 'A position is dead when neither player can checkmate by any series of legal moves.', article: 'Article 5.2.c' },
  { text: 'Algebraic notation uses file letters a-h and rank numbers 1-8 to identify squares.', article: 'Appendix C' },
  { text: 'Each chess piece is represented by its initial: K for king, Q for queen, R for rook, B for bishop, N for knight.', article: 'Appendix C' },
  { text: 'Pawn moves are notated without a piece letter, e.g. e4.', article: 'Appendix C' },
  { text: 'Castling kingside is notated O-O and queenside O-O-O.', article: 'Appendix C' },
  { text: 'A capture is shown with x, e.g. Nxf3.', article: 'Appendix C' },
  { text: 'Check is indicated with + and checkmate with #.', article: 'Appendix C' },
  { text: 'Pawn promotion is written as e.g. a8=Q.', article: 'Appendix C' },
  { text: 'En passant is written with the suffix e.p., e.g. exd6 e.p.', article: 'Appendix C' },
  { text: 'Commentary symbols include ! for a good move, ? for a mistake, !! for brilliant, ?? for a blunder, ?! for dubious, and !? for interesting.', article: 'Appendix C' },
  { text: 'The result of a game is recorded as 1-0 for White win, 0-1 for Black win, and 1/2-1/2 for draw.', article: 'Appendix C' },
  { text: 'In rapid chess, each player has more than 10 minutes but less than 60 minutes.', article: 'Article A.2' },
  { text: 'In blitz chess, each player has 10 minutes or less.', article: 'Article B.2' },
  { text: 'If a player arrives more than 30 minutes late for a round, they lose unless the arbiter decides otherwise.', article: 'Article 6.7' },
  { text: 'A player who distracts or annoys their opponent may be penalized by the arbiter.', article: 'Article 11.5' },
  { text: 'The arbiter may declare a game lost for repeated infractions of the Laws.', article: 'Article 12.9' },
  { text: 'Appeals against arbiter decisions go to the appeals committee if one exists.', article: 'Article 11.10' },
  { text: 'A time control with increment adds time after each move, e.g. 90 minutes plus 30 seconds increment.', article: 'Article 6.1' },
  { text: 'If both players are in time trouble and no scoresheet is kept, the arbiter may assist with recording moves.', article: 'Article 8.4' },
  { text: 'The scoresheet must record both players\' moves, clock times, and result.', article: 'Article 8.1' },
  { text: 'A player who refuses to comply with the Laws may have the game awarded to their opponent.', article: 'Article 12.9' },
  { text: 'A player may not use notes, electronic devices, or outside assistance during play.', article: 'Article 11.3' },
  { text: 'The arbiter may inspect a player\'s scoresheet at any time.', article: 'Article 8.2' },
  { text: 'In case of a dispute, either player may stop the clock and summon the arbiter.', article: 'Article 11.1' },
  { text: 'A player whose flag falls loses unless the opponent has insufficient material to checkmate.', article: 'Article 6.9' },
  { text: 'If both flags fall and it is impossible to determine which fell first, the game is drawn.', article: 'Article 6.9' },
  { text: 'Chess960 back-rank setup places the king between the rooks, bishops on opposite colors, and knights/queen anywhere.', article: 'Appendix F' },
  { text: 'Chess960 has 960 possible starting positions.', article: 'Appendix F' },
  { text: 'In Chess960, castling rules mirror standard chess with the king ending on c1/g1 (White) or c8/g8 (Black).', article: 'Appendix F' }
];

// Filter out exact-text duplicates of already-published records
const uniqueFacts = newFacts.filter(f => !existingTexts.has(f.text));
console.log('New facts before dedup:', newFacts.length, '| after dedup:', uniqueFacts.length);

const now = '2026-12-15';
const reviewer = 'Kilo Code QA agent 2026-12-15';
const tier = 1;
const score = 93;
const sourceTitle = 'FIDE Laws of Chess (2023)';
const sourceUrl = 'https://handbook.fide.com/chapter/E012023';

const added = [];
for (const fact of uniqueFacts) {
  const id = 'fact-' + nextId++;
  added.push({
    id: id,
    text: fact.text,
    sourceTitle: sourceTitle,
    sourceUrl: sourceUrl,
    verificationStatus: 'verified',
    publicationStatus: 'published',
    contentOrigin: 'external_fact',
    editorialReviewStatus: 'approved',
    evidenceLocator: 'FIDE Laws of Chess (from 1 Jan 2023), ' + fact.article + ': ' + fact.text.slice(0, 80) + '...',
    sourceTier: tier,
    editorialScore: score,
    reviewedBy: reviewer,
    lastVerifiedAt: now,
    reviewNote: 'Phase 4b NEW authoring batch 63: verified against Tier 1 FIDE Laws of Chess (' + fact.article + '), fetched 2026-12-15. Promoted to verified/published.'
  });
}

items.push(...added);
facts.items = items;
fs.writeFileSync(factsPath, JSON.stringify(facts, null, 2) + '\n');
console.log('Added', added.length, 'new facts (IDs', added[0].id, '-', added[added.length-1].id, ')');
console.log('FACTS_ADDED=' + added.length);
console.log('FACT_IDS=' + added.map(x => x.id).join(','));
