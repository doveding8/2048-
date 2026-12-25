(() => {
  const SIZE = 4;
  const boardEl = document.getElementById("board");
  const scoreEl = document.getElementById("score");
  const bestEl = document.getElementById("best");
  const messageEl = document.getElementById("message");
  const newGameBtn = document.getElementById("new-game");
  let grid = [];
  let score = 0;
  let best = Number(localStorage.getItem("2048-best") || 0);
  let won = false;
  let over = false;
  bestEl.textContent = best;

  function emptyGrid(){return Array.from({length:SIZE},()=>Array(SIZE).fill(0))}
  function addTile(){
    const empty=[];
    for(let r=0;r<SIZE;r++)for(let c=0;c<SIZE;c++)if(!grid[r][c])empty.push([r,c]);
    if(!empty.length)return;
    const [r,c]=empty[Math.floor(Math.random()*empty.length)];
    grid[r][c]=Math.random()<0.9?2:4;
  }
  function startGame(){
    grid=emptyGrid();score=0;won=false;over=false;
    addTile();addTile();
    messageEl.textContent="使用方向键或在棋盘上滑动来移动方块。";
    render();
  }
  function render(){
    boardEl.innerHTML="";
    for(let r=0;r<SIZE;r++)for(let c=0;c<SIZE;c++){
      const value=grid[r][c],cell=document.createElement("div");
      cell.className="cell";cell.setAttribute("role","gridcell");
      cell.dataset.value=value||"";cell.textContent=value||"";
      boardEl.appendChild(cell);
    }
    scoreEl.textContent=score;bestEl.textContent=best;
  }
  function slide(line){
    const values=line.filter(Boolean),result=[];
    for(let i=0;i<values.length;i++){
      if(values[i]===values[i+1]){
        const merged=values[i]*2;result.push(merged);score+=merged;i++;
        if(merged===2048)won=true;
      }else result.push(values[i]);
    }
    while(result.length<SIZE)result.push(0);
    return result;
  }
  function canMove(){
    for(let r=0;r<SIZE;r++)for(let c=0;c<SIZE;c++){
      if(!grid[r][c])return true;
      if(c<SIZE-1&&grid[r][c]===grid[r][c+1])return true;
      if(r<SIZE-1&&grid[r][c]===grid[r+1][c])return true;
    }
    return false;
  }
  function move(direction){
    if(over)return;
    const before=JSON.stringify(grid),next=emptyGrid();
    for(let i=0;i<SIZE;i++){
      let line;
      if(direction==="left"||direction==="right"){
        line=[...grid[i]];if(direction==="right")line.reverse();
        line=slide(line);if(direction==="right")line.reverse();next[i]=line;
      }else{
        line=Array.from({length:SIZE},(_,r)=>grid[r][i]);
        if(direction==="down")line.reverse();
        line=slide(line);if(direction==="down")line.reverse();
        for(let r=0;r<SIZE;r++)next[r][i]=line[r];
      }
    }
    grid=next;
    if(JSON.stringify(grid)===before){won=false;return}
    addTile();
    if(score>best){best=score;localStorage.setItem("2048-best",String(best))}
    render();
    if(won){messageEl.textContent="恭喜你！成功合成 2048！继续挑战更高分数吧。";won=false}
    if(!canMove()){over=true;messageEl.textContent="游戏结束！点击“重新开始”再玩一次。"}
  }
  document.addEventListener("keydown",e=>{
    const keys={ArrowLeft:"left",ArrowRight:"right",ArrowUp:"up",ArrowDown:"down"};
    if(keys[e.key]){e.preventDefault();move(keys[e.key])}
  });
  let startX=0,startY=0;
  boardEl.addEventListener("touchstart",e=>{
    const t=e.changedTouches[0];startX=t.clientX;startY=t.clientY;
  },{passive:true});
  boardEl.addEventListener("touchend",e=>{
    const t=e.changedTouches[0],dx=t.clientX-startX,dy=t.clientY-startY;
    if(Math.max(Math.abs(dx),Math.abs(dy))<24)return;
    move(Math.abs(dx)>Math.abs(dy)?(dx>0?"right":"left"):(dy>0?"down":"up"));
  },{passive:true});
  newGameBtn.addEventListener("click",startGame);
  startGame();
})();