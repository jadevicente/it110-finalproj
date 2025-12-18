import Squares from './Effects/Squares';

export default function Effects({ className}) {
  return (
    <div className={className}>
        <Squares 
        speed={0.5} 
        squareSize={40}
        direction='diagonal' // up, down, left, right, diagonal
        borderColor='#061f72ff'
        hoverFillColor='#2ac4f3ff'
        />
    </div>
  );
}