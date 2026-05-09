import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-jobnimbus-navbar',
  standalone: true,
  imports: [CommonModule],
  template: `
    <nav class="w-full shadow-md sticky top-0 z-[60]" style="height: 52px; background: #394667;">
      <div class="max-w-[1440px] mx-auto px-4 h-full flex items-center gap-3">

        <!-- Logo (JobNimbus SVG, white) -->
        <div class="flex-shrink-0">
          <svg xmlns="http://www.w3.org/2000/svg" width="57" height="39" viewBox="0 0 122 83" fill="none">
            <g fill="#FFF" fill-rule="evenodd">
              <path d="M64 0v58h58C121.997 25.969 96.031.003 64 0zM58 0H0v58c32.031-.003 57.997-25.969 58-58z"/>
              <path d="M.02 11.399l3.626-.628v1.574c-.057.627.17 1.246.617 1.688.404.352.924.542 1.46.533.566.036 1.117-.192 1.493-.618.367-.444.557-1.008.533-1.583V.698h3.814v11.766c.004.758-.14 1.509-.423 2.211-.278.696-.699 1.325-1.235 1.848-1.11 1.1-2.615 1.708-4.178 1.688-.795.012-1.585-.123-2.33-.398-.676-.248-1.291-.639-1.803-1.146-.505-.511-.903-1.12-1.17-1.787-.292-.739-.436-1.527-.423-2.32l.02-1.161zM19.272 5.458c.863-.002 1.717.167 2.514.498 1.526.607 2.742 1.805 3.372 3.322.337.81.507 1.68.498 2.559.008.881-.161 1.755-.498 2.57-.314.755-.775 1.44-1.355 2.016-.57.568-1.247 1.016-1.992 1.32-1.616.624-3.407.624-5.024 0-1.528-.611-2.745-1.815-3.371-3.337-.337-.814-.507-1.688-.498-2.569-.01-.878.16-1.749.498-2.56.63-1.516 1.845-2.714 3.37-3.32.789-.328 1.633-.497 2.486-.499zm0 9.347c.34 0 .677-.062.996-.18.323-.119.616-.31.856-.557.261-.266.468-.58.608-.926.305-.857.305-1.793 0-2.65-.135-.347-.342-.663-.608-.926-.245-.24-.536-.426-.856-.547-.32-.118-.656-.179-.996-.18-.34.002-.677.062-.996.18-.324.12-.619.307-.867.547-.267.262-.474.578-.607.927-.306.851-.306 1.782 0 2.634.135.352.342.672.607.94.243.25.54.44.867.559.319.117.656.177.996.179zM26.98 17.827V.34h3.6v6.618c.343-.442.797-.786 1.315-.996.68-.303 1.417-.452 2.161-.438.807-.013 1.607.149 2.346.473.672.301 1.27.747 1.752 1.305.49.587.862 1.264 1.096 1.991.265.804.396 1.645.388 2.49.01.864-.133 1.722-.423 2.535-.26.736-.662 1.413-1.185 1.992-.508.556-1.125 1.002-1.813 1.31-.726.318-1.512.478-2.305.467-.722.018-1.438-.14-2.087-.458-.534-.253-.984-.656-1.294-1.16v1.354l-3.55.005zm8.963-6.015c.01-.45-.063-.896-.214-1.32-.126-.348-.328-.665-.592-.926-.249-.242-.546-.429-.872-.547-.663-.24-1.388-.24-2.051 0-.326.12-.623.306-.872.547-.264.263-.469.579-.602.927-.161.42-.239.869-.23 1.32-.01.445.068.888.23 1.304.14.346.344.662.602.931.248.247.545.44.872.568.327.125.675.189 1.025.189.35 0 .697-.06 1.026-.18.33-.116.628-.307.872-.557.262-.268.464-.59.592-.941.158-.42.237-.866.234-1.315h-.02zM52.008 17.827L44.951 6.564 44.951 17.822 41.162 17.822 41.162.693 45.798.693 52.232 11.11 52.232.698 56.051.698 56.051 17.827zM58.6 2.147c-.001-.286.057-.57.17-.832C58.984.8 59.39.388 59.905.17c.259-.114.54-.172.822-.17.579-.013 1.138.215 1.544.628.837.841.837 2.201 0 3.042-.406.414-.965.641-1.544.628-.283.002-.563-.055-.822-.17-.794-.342-1.308-1.126-1.304-1.991v.01zm.314 15.68V5.822h3.67v12.005h-3.67zM65.074 17.827V5.822h3.486v1.374c.16-.27.366-.51.607-.712.26-.222.548-.408.857-.553.317-.156.651-.275.996-.353.326-.078.66-.118.996-.12.764-.023 1.52.148 2.2.498.58.318 1.05.802 1.35 1.39.4-.61.948-1.11 1.593-1.45.667-.303 1.394-.451 2.127-.433.562 0 1.121.086 1.658.254.527.164 1.013.439 1.424.807.431.399.771.886.996 1.429.266.668.393 1.383.374 2.101v7.778h-3.55v-6.971c.014-.518-.147-1.025-.459-1.44-.36-.417-.9-.637-1.45-.592-.568-.037-1.121.195-1.493.628-.328.401-.504.906-.498 1.424v6.937h-3.64v-6.972c.015-.518-.146-1.025-.458-1.439-.372-.428-.93-.65-1.494-.593-.57-.041-1.125.192-1.494.628-.331.41-.508.922-.498 1.449v6.912l-3.63.024zM85.655 17.827V.34h3.6v6.618c.344-.44.797-.784 1.315-.996.68-.302 1.417-.452 2.16-.438.807-.013 1.607.149 2.346.473.673.301 1.271.747 1.753 1.305.491.586.863 1.263 1.095 1.991.265.804.396 1.645.389 2.49.01.864-.134 1.722-.423 2.535-.26.736-.662 1.413-1.186 1.992-.507.555-1.122 1-1.807 1.31-.728.317-1.516.477-2.31.467-.723.018-1.439-.14-2.087-.458-.534-.255-.983-.657-1.295-1.16v1.354l-3.55.005zm8.963-6.015c.008-.45-.067-.897-.22-1.32-.125-.348-.328-.665-.592-.926-.248-.242-.545-.429-.871-.547-.663-.24-1.389-.24-2.052 0-.323.12-.618.307-.866.547-.267.262-.475.578-.608.927-.16.42-.238.869-.229 1.32-.01.445.068.888.23 1.304.139.347.345.663.607.931.246.247.541.44.866.568.328.125.675.189 1.026.189.35 0 .697-.06 1.026-.18.33-.116.627-.307.871-.557.262-.268.464-.59.593-.941.16-.42.244-.865.244-1.315h-.025zM107.42 17.827c-.042-.186-.067-.376-.074-.567v-.643c-.323.52-.81.916-1.385 1.126-.582.228-1.202.347-1.827.348-.666.011-1.327-.116-1.942-.373-.545-.226-1.036-.565-1.44-.996-.387-.436-.687-.943-.88-1.494-.203-.583-.304-1.196-.3-1.812V5.822h3.67v6.812c-.02.537.145 1.065.469 1.494.363.424.907.648 1.464.602.546.026 1.078-.18 1.464-.568.372-.406.567-.943.542-1.493V5.822h3.67v9.854c0 .548 0 1.021.05 1.414.05.394.055.638.07.737h-3.55zM115.248 13.864c.033.42.209.818.498 1.125.37.358.876.54 1.39.498.377.029.75-.083 1.05-.314.218-.176.346-.441.349-.722.001-.224-.09-.439-.254-.592-.267-.215-.587-.353-.926-.399l-1.38-.313c-.571-.12-1.124-.316-1.643-.583-.417-.215-.793-.501-1.11-.846-.28-.307-.495-.668-.628-1.061-.13-.39-.195-.799-.194-1.21-.002-.533.114-1.06.339-1.544.226-.485.552-.918.956-1.27.428-.374.923-.664 1.459-.856.597-.215 1.228-.321 1.862-.314.749-.021 1.494.102 2.196.364.542.204 1.04.512 1.464.906.353.326.636.72.832 1.16.166.362.272.75.313 1.145l-3.042.558c-.048-.392-.223-.757-.498-1.04-.333-.315-.784-.473-1.24-.434-.328-.01-.651.087-.921.274-.25.172-.396.459-.389.762-.011.232.088.456.27.603.195.155.429.256.677.293l1.593.314c1.058.153 2.038.648 2.789 1.41.586.645.91 1.487.906 2.36 0 .511-.098 1.019-.289 1.493-.2.493-.506.935-.896 1.295-.436.398-.943.709-1.494.916-.673.246-1.385.365-2.102.349-.812.026-1.62-.109-2.38-.398-.573-.226-1.094-.565-1.534-.996-.362-.352-.654-.77-.861-1.23-.167-.367-.268-.76-.299-1.16l3.137-.543z" transform="translate(0 63.5)"/>
            </g>
          </svg>
        </div>

        <!-- Hamburger — hidden on mobile -->
        <button type="button" class="hidden md:flex w-8 h-8 flex-shrink-0 items-center justify-center rounded transition-colors cursor-default" style="color: rgba(255,255,255,0.75);">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
            <line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/>
          </svg>
        </button>

        <!-- Primary nav — hidden on mobile -->
        <div class="hidden md:flex items-center h-full flex-1 overflow-hidden">
          @for (item of navItems; track item.label) {
            <button
              type="button"
              class="px-3 text-[13px] font-bold whitespace-nowrap transition-colors rounded-md self-center cursor-default"
              style="margin-top: 1px; margin-bottom: 1px; padding-top: 7px; padding-bottom: 7px;"
              [style.color]="item.active ? '#fff' : 'rgba(255,255,255,0.9)'"
              [style.background]="item.active ? 'rgba(255,255,255,0.14)' : 'transparent'"
              [style.backdrop-filter]="item.active ? 'blur(4px)' : 'none'"
              [style.border]="item.active ? '1px solid rgba(255,255,255,0.22)' : '1px solid transparent'"
              [style.box-shadow]="item.active ? 'inset 0 1px 0 rgba(255,255,255,0.2)' : 'none'"
            >{{ item.label }}</button>
          }
        </div>

        <!-- Right cluster -->
        <div class="flex items-center gap-2 flex-shrink-0 ml-auto">

          <!-- Quick-add: white bg, blue icon -->
          <button type="button" class="hidden md:flex w-7 h-7 rounded-md items-center justify-center transition-colors flex-shrink-0 cursor-default" style="background: #fff; color: #394667;">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round">
              <path d="M12 5v14M5 12h14"/>
            </svg>
          </button>

          <!-- Search — hidden on mobile -->
          <div class="hidden md:flex items-center gap-2 rounded-lg px-3 py-1.5 w-64" style="background: rgba(255,255,255,0.12);">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.5)" stroke-width="2" stroke-linecap="round" class="flex-shrink-0">
              <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
            </svg>
            <span class="text-[12px] whitespace-nowrap" style="color: rgba(255,255,255,0.45);">Search Contacts, Jobs, Tasks…</span>
          </div>

          <!-- Notifications -->
          <button type="button" class="relative w-7 h-7 flex items-center justify-center transition-colors flex-shrink-0 cursor-default" style="color: rgba(255,255,255,0.75);">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
              <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/>
            </svg>
            <span class="absolute top-0.5 right-0.5 w-2 h-2 rounded-full bg-red-400" style="border: 1.5px solid #394667;"></span>
          </button>

          <!-- Help -->
          <button type="button" class="hidden sm:flex w-7 h-7 items-center justify-center transition-colors flex-shrink-0 rounded-full text-[11px] font-bold cursor-default" style="color: rgba(255,255,255,0.75); border: 1.5px solid rgba(255,255,255,0.3);">
            ?
          </button>

          <!-- Avatar -->
          <button type="button" class="flex items-center gap-1.5 pl-1 flex-shrink-0 cursor-default">
            <div class="w-7 h-7 rounded-full flex items-center justify-center text-[11px] font-bold flex-shrink-0" style="background: #FF6B35; color: #fff;">JL</div>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.5)" stroke-width="2.5" stroke-linecap="round" class="hidden sm:block">
              <polyline points="6 9 12 15 18 9"/>
            </svg>
          </button>
        </div>
      </div>
    </nav>
  `,
})
export class JobnimbusNavbarComponent {
  public readonly navItems = [
    { label: 'Contacts', active: false },
    { label: 'Jobs', active: false },
    { label: 'Tasks', active: false },
    { label: 'Calendar', active: false },
    { label: 'Boards', active: false },
    { label: 'Reports', active: false },
    { label: 'Estimates', active: true },
    { label: 'Invoices', active: false },
  ];
}
