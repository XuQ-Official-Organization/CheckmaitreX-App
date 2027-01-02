// Official Lichess board and piece themes
// Board images: https://lichess1.org/assets/images/board/{name}.png|jpg
// Piece sets: https://lichess1.org/assets/piece/{name}/{piece}.svg

export type LichessBoardTheme = {
  id: string
  name: string
  url: string
  thumbnail?: string
}

export const LICHESS_BOARD_THEMES: LichessBoardTheme[] = [
  { id: 'blue', name: 'Blue', url: 'https://lichess1.org/assets/images/board/blue.png' },
  { id: 'blue2', name: 'Blue 2', url: 'https://lichess1.org/assets/images/board/blue2.jpg' },
  { id: 'blue3', name: 'Blue 3', url: 'https://lichess1.org/assets/images/board/blue3.jpg' },
  { id: 'blue-marble', name: 'Blue Marble', url: 'https://lichess1.org/assets/images/board/blue-marble.jpg' },
  { id: 'brown', name: 'Brown', url: 'https://lichess1.org/assets/images/board/brown.png' },
  { id: 'canvas2', name: 'Canvas', url: 'https://lichess1.org/assets/images/board/canvas2.jpg' },
  { id: 'green', name: 'Green', url: 'https://lichess1.org/assets/images/board/green.png' },
  { id: 'green-plastic', name: 'Green Plastic', url: 'https://lichess1.org/assets/images/board/green-plastic.png' },
  { id: 'grey', name: 'Grey', url: 'https://lichess1.org/assets/images/board/grey.jpg' },
  { id: 'horsey', name: 'Horsey', url: 'https://lichess1.org/assets/images/board/horsey.jpg' },
  { id: 'leather', name: 'Leather', url: 'https://lichess1.org/assets/images/board/leather.jpg' },
  { id: 'maple', name: 'Maple', url: 'https://lichess1.org/assets/images/board/maple.jpg' },
  { id: 'maple2', name: 'Maple 2', url: 'https://lichess1.org/assets/images/board/maple2.jpg' },
  { id: 'marble', name: 'Marble', url: 'https://lichess1.org/assets/images/board/marble.jpg' },
  { id: 'metal', name: 'Metal', url: 'https://lichess1.org/assets/images/board/metal.jpg' },
  { id: 'olive', name: 'Olive', url: 'https://lichess1.org/assets/images/board/olive.jpg' },
  { id: 'pink-pyramid', name: 'Pink Pyramid', url: 'https://lichess1.org/assets/images/board/pink-pyramid.png' },
  { id: 'purple', name: 'Purple', url: 'https://lichess1.org/assets/images/board/purple.png' },
  { id: 'purple-diag', name: 'Purple Diagonal', url: 'https://lichess1.org/assets/images/board/purple-diag.png' },
  { id: 'wood', name: 'Wood', url: 'https://lichess1.org/assets/images/board/wood.jpg' },
  { id: 'wood2', name: 'Wood 2', url: 'https://lichess1.org/assets/images/board/wood2.jpg' },
  { id: 'wood3', name: 'Wood 3', url: 'https://lichess1.org/assets/images/board/wood3.jpg' },
  { id: 'wood4', name: 'Wood 4', url: 'https://lichess1.org/assets/images/board/wood4.jpg' },
]

export const LICHESS_PIECE_SETS = [
  'alpha', 'anarcandy', 'caliente', 'california', 'cardinal', 'cburnett',
  'celtic', 'chess7', 'chessboart', 'chessnut', 'companion', 'cooke',
  'disguised', 'dubrovny', 'fantasy', 'firi', 'fresca', 'gioco', 'governor',
  'horsey', 'icpieces', 'kiwen-suwi', 'kosal', 'leipzig', 'letter', 'maestro',
  'merida', 'minimal-warmth', 'monarchy', 'mono', 'mpchess', 'papercut',
  'pirouetti', 'pixel', 'reillycraig', 'rhosgfx', 'riohacha', 'shahi-ivory-brown',
  'shapes', 'spatial', 'staunty', 'tatiana', 'totoy', 'xkcd',
]
