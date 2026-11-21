export const TOOL_NAMES={shovel:'Shovel',wateringcan:'Watering can',binoculars:'Binoculars',icedrill:'Ice drill'};
const TOOL_HOME={shovel:'garden shed',wateringcan:'garden shed',binoculars:'desert ranger station',icedrill:'sea-ice research hut'};
export function ownTool(s,id){return s.tools.includes(id);}
export function borrowTool(s,id){if(!(id in TOOL_NAMES))throw Error('Unknown tool.');if(!ownTool(s,id))s.tools.push(id);s.barrow.attached=false;s.equipped=id;}
export function equipTool(s,id){if(id!==null&&!ownTool(s,id))throw Error('Borrow that tool from the '+(TOOL_HOME[id]||'garden shed')+' first.');s.barrow.attached=false;s.equipped=id;}
export function takeBarrow(s){s.equipped=null;s.barrow.attached=true;s.barrow.region=s.position.region;}
export function parkBarrow(s){s.barrow.attached=false;}
export function requireTool(s,id){if(!ownTool(s,id))throw Error('Fetch the '+TOOL_NAMES[id].toLowerCase()+' from the '+TOOL_HOME[id]+'.');if(s.barrow.attached)throw Error('Park the wheelbarrow, then equip your '+TOOL_NAMES[id].toLowerCase()+'.');if(s.equipped!==id)throw Error('Equip your '+TOOL_NAMES[id].toLowerCase()+' from the toolbelt.');}
export function loadBarrow(s){if(!s.barrow.attached)throw Error('Bring the wheelbarrow to the soil pile first.');if(s.barrow.load!=='empty')throw Error('The wheelbarrow is already loaded.');s.barrow.load='compost';}
export function unloadBarrow(s){if(!s.barrow.attached||s.barrow.load!=='compost')throw Error('Push the loaded wheelbarrow to these planting beds.');s.barrow.load='empty';s.barrow.attached=false;}
