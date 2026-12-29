const s=(o)=>o;
export default { content:['./index.html','./src/**/*.{ts,tsx}'], theme:{ extend:{
 colors:{
  primary:s({5:'#F7F7FE',10:'#EEEFFD',20:'#DEE0FB',30:'#CDD0FA',40:'#BDC0F8',50:'#ACB0F6',60:'#9BA1F4',70:'#8B91F2',100:'#5962ED',DEFAULT:'#5962ED'}),
  secondary:s({5:'#FFF9F2',10:'#FFF2E5',20:'#FFE6CC',50:'#FEC080',100:'#FD8100',DEFAULT:'#FD8100'}),
  neutral:s({0:'#FFFFFF',1:'#FCFCFC',3:'#F7F7F7',5:'#F2F2F2',10:'#E5E5E5',20:'#CCCCCC',30:'#B2B2B2',40:'#999999',50:'#808080',60:'#666666',70:'#4D4D4D',80:'#333333',90:'#1A1A1A',100:'#000000'}),
  alert:s({5:'#FDF9F2',10:'#FAF3E5',20:'#F5E7CC',50:'#E7C480',100:'#CE8900',DEFAULT:'#CE8900'}),
  success:s({5:'#F2FBF5',10:'#E5F8EB',20:'#CCF0D7',50:'#80DB9B',100:'#00B637',DEFAULT:'#00B637'}),
  error:s({3:'#FFF7F7',5:'#FFF2F2',10:'#FFE5E5',20:'#FFCCCC',50:'#FF8080',100:'#FF0000',DEFAULT:'#FF0000'}),
 },
 fontFamily:{sans:['Poppins','sans-serif']},
 boxShadow:{card:'0 2px 12px rgba(0,0,0,.15)',banner:'0 2px 24px rgba(0,0,0,.10)',soft:'0 0 12px rgba(0,0,0,.15)',up:'0 -2px 12px rgba(0,0,0,.08)'},
 screens:{lg:'1024px'},
 keyframes:{slideIn:{from:{transform:'translateX(110%)'},to:{transform:'none'}},sheetIn:{from:{transform:'translateY(100%)'},to:{transform:'none'}},fade:{from:{opacity:0},to:{opacity:1}},pop:{from:{opacity:0,transform:'translate(-50%,-48%) scale(.97)'},to:{opacity:1,transform:'translate(-50%,-50%)'}}},
 animation:{slideIn:'slideIn .3s cubic-bezier(.32,.72,0,1)',sheetIn:'sheetIn .3s cubic-bezier(.32,.72,0,1)',fade:'fade .2s ease-out',pop:'pop .2s ease-out'},
}},plugins:[] }
