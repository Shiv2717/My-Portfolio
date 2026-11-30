import CassettePlayer from './CassettePlayer';

const songs = [
  ['Enter Sandman', 'Metallica', 'CHIWNDAwTqQ'],
  ['Highway to Hell', 'AC/DC', 'l482T0yNkeo'],
  ['War Pigs', 'Black Sabbath', 'LQUXuQ6Zd9w'],
  ['Loser', 'Tame Impala', 's3a4OQR-10M'],
  ['The Less I Know the Better', 'Tame Impala', '2SUwOgmvzK4'],
  ['Sunflower', 'Post Malone & Swae Lee', 'ApXoWvfEYVU'],
  ['Old Town Road', 'Lil Nas X', '9YpvNgCSaCU'],
  ['Die for You', 'The Weeknd', 'RpyN9pFXUCg'],
  ['I Wanna Be Yours', 'Arctic Monkeys', 'nyuo9-OjNNg'],
  ['Apocalypse', 'Cigarettes After Sex', 'sElE_BfQ67s']
];

export default function FavoriteSongs() {
  return <section id="music" className="p-section">
    <h2 className="p-title">Favorite songs<span>.</span></h2>
    <CassettePlayer songs={songs} />
  </section>;
}
