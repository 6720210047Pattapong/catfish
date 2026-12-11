const scene = document.querySelector('a-scene');
const catTarget = document.querySelector('#cat-target');
const itemTarget = document.querySelector('#item-target');
const mouseTarget = document.querySelector('#mouse-target');
const mouseAction = document.querySelector('#mouse-action');
const fishAction = document.querySelector('#fish-action');
const catMotion = document.querySelector('#cat-motion');
const powerRing = document.querySelector('#power-ring');
const catStatus = document.querySelector('#cat-status');
const mouseStatus = document.querySelector('#mouse-status');
const itemStatus = document.querySelector('#item-status');
const message = document.querySelector('#message');

const demoMode = new URLSearchParams(location.search).has('demo');
//เก็บสถานะการ์ดแยกกัน ทำให้ส่องใบไหนก่อนก็ได้
const state = {
  catSeen: false,
  itemSeen: false,
  mouseSeen: false
};
let powered = false;

function shouldPowerCat() {
  // TODO: แก้บรรทัด return false ด้านล่าง ให้ตรวจ state.catSeen และ state.itemSeen ด้วย &&
  // ให้คืน true เฉพาะเมื่อทั้งสองค่าเป็น true พร้อมกัน ถ้าหายไปหนึ่งใบต้องคืน false
  return false;
}

function render() {
  // หน้าเดโม (?demo) ใช้เงื่อนไขที่เตรียมไว้ URL ปกติเรียก shouldPowerCat() ที่นิสิตเติม
  const nextPowered = demoMode ? state.catSeen && state.itemSeen : shouldPowerCat();
  const fishKilled = state.itemSeen && (state.catSeen || state.mouseSeen);
  mouseAction.setAttribute('visible', state.mouseSeen);
  mouseAction.setAttribute('rotation',
    state.catSeen && state.mouseSeen ? '0 0 90' : '0 0 0');
  fishAction.setAttribute('rotation',
    fishKilled ? '180 0 0' : '0 0 0');
  catStatus.textContent = state.catSeen ? 'พบแล้ว' : 'ยังไม่พบ';
  mouseStatus.textContent = state.mouseSeen ? 'พบแล้ว' : 'ยังไม่พบ';
  itemStatus.textContent = state.itemSeen ? 'พบแล้ว' : 'ยังไม่พบ';

  if (nextPowered !== powered) {
    powered = nextPowered;
    powerRing.setAttribute('visible', powered);
    message.classList.toggle('powered', powered);

    if (powered) {
      catMotion.setAttribute('animation__power', {
        property: 'position', from: '0 0 0', to: '0 0.12 0',
        dur: 420, dir: 'alternate', loop: true, easing: 'easeInOutSine'
      });
    } else {
      catMotion.removeAttribute('animation__power');
      catMotion.setAttribute('position', '0 0 0');
    }
  }

  if (powered && state.catSeen && state.itemSeen) {
    message.textContent = 'แมวได้พลังแล้ว · ปลาตาย';
  } else if (powered) {
    message.textContent = 'แมวได้พลังแล้ว!';
  } else if (fishKilled) {
    message.textContent = `${state.catSeen ? 'แมว' : 'หนู'}เจอปลาแล้ว · ปลาตาย`;
  } else if (state.catSeen && state.mouseSeen) {
    message.textContent = 'แมวเจอหนูแล้ว · หนูตาย';
  } else if (state.mouseSeen) {
    message.textContent = 'พบหนูแล้ว · รอการ์ดแมว';
  } else if (state.catSeen && state.itemSeen) {
    message.textContent = 'พบทั้งสองใบแล้ว · เติม TODO ให้แมวตอบสนอง';
  } else if (state.catSeen) {
    message.textContent = 'แมวรอปลา · ขยับการ์ดปลาเข้ากล้อง';
  } else if (state.itemSeen) {
    message.textContent = 'พบปลา · ขยับการ์ดแมวเข้ากล้อง';
  } else {
    message.textContent = 'ส่องการ์ดแมวหรือการ์ดปลา';
  }
}

//key ระบุว่าจะอัปเดต catSeen หรือ itemSeen ตามการ์ดที่ส่งเข้ามา
function watchTarget(target, key) {
  // พบการ์ดใบนี้ ให้ตั้งสถานะเป็น true แล้วตรวจเงื่อนไขทั้งคู่อีกครั้ง
  target.addEventListener('targetFound', () => {
    state[key] = true;
    render();
  });
  // ติดตามการ์ดใบนี้ไม่ได้แล้ว ให้ตั้งสถานะเป็น false แล้วอัปเดตหน้าจอและพลังของแมว
  target.addEventListener('targetLost', () => {
    state[key] = false;
    render();
  });
}

watchTarget(catTarget, 'catSeen');
watchTarget(itemTarget, 'itemSeen');
mouseTarget.addEventListener('targetFound', () => {
  state.mouseSeen = true;
  render();
});
mouseTarget.addEventListener('targetLost', () => {
  state.mouseSeen = false;
  render();
});
scene.addEventListener('arReady', render);
scene.addEventListener('arError', () => {
  message.textContent = 'เปิด AR ไม่ได้ · ใช้ HTTPS/localhost และตรวจสิทธิ์กล้องกับไฟล์ .mind';
});
if (!window.isSecureContext) {
  message.textContent = 'เปิดผ่านลิงก์ HTTPS ของ GitHub Pages เพื่อใช้กล้อง';
}
