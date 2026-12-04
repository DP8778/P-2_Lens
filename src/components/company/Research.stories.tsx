import type {Meta,StoryObj} from '@storybook/nextjs-vite';
import {RohlikResearch} from '@/app/[lang]/markets/rohlik/RohlikResearch';
import {AvastResearch} from '@/app/[lang]/markets/avast/AvastResearch';
const meta={title:'Lens finál/Firmy',parameters:{layout:'fullscreen',backgrounds:{default:'light',values:[{name:'light',value:'#f4f6f7'}]}},decorators:[Story=><div data-theme="light"><Story/></div>]} satisfies Meta;
export default meta;
type Story=StoryObj<typeof meta>;
export const Rohlik:Story={name:'Rohlik Group',render:()=> <RohlikResearch lang="cs-CZ"/>};
export const Avast:Story={name:'Avast · 2021',render:()=> <AvastResearch lang="cs-CZ"/>};
