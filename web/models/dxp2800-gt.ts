import type { Model } from './schema';

export default {
    id: 'dxp2800-gt',
    name: 'DXP2800 GT',
    series: 'DXP',
    dmiPattern: '^DXP2800 GT',
    fixtureDmi: 'DXP2800 GT',
    cpu: 'AMD Ryzen Embedded R2514',
    ram: { type: 'DDR4', mt: 3200 },
    bays: 2,
    m2Slots: 2,
    m2: { slots: ['m2-1', 'm2-2'], pcieSlot: false },
    lan: { maxMbit: [10000] },
    led: 'bays',
    caseView: 'full',
    caseVariant: 'rear2800',
    fan: { chip: 'Chipsea CS201x embedded controller', fans: { fan1: 'cpu', fan3: 'case' }, kind: 'probe', minPctFloor: 25 },
    verified: {
        leds: {
            status: 'community',
            by: 'nlvw (issue 366)',
            ref: 'https://github.com/ugreen-nas-control/ugreen-nas-control/issues/366',
            note: 'A community tester (plugin 5.7.0, BIOS APS15024) found 4 LEDs (probe ok at cs201x) and they worked after setting `cs201x_leds="1"` in leds.cfg; the opt-in stays and the UI has no switch for it. Bay order and Identify not confirmed. The path writes the boot-finish 1 to 0x20005440 like other tools (issue 123).'
        },
        fans: {
            status: 'community',
            by: '321chills (issue 95)',
            ref: 'https://github.com/ugreen-nas-control/ugreen-nas-control/issues/95',
            note: "Fan control stays off until you run `/usr/local/emhttp/plugins/ugreen-nas-control/backend/ugreen-nas-fan cs201x confirm`. A community tester (2026-10-31, next channel) saw both fans follow the modes and a custom curve, 1834 rpm (CPU) and 603 rpm (case) at 25 %, and the BIOS speed (about 60 %) back after removing the plugin. Registers and fan roles are from UGREEN's own CS201x driver. 25 % floor, stall point not measured."
        },
        case: {
            status: 'expected',
            note: "Inside after UGREEN's manual; M.2 numbering and bay order assumed. Front and rear after the product photos, not compared on a device."
        },
        sensors: { status: 'expected' },
        panel: { status: 'expected', note: "Buttons from UGREEN's driver source; the vendor driver has no beeper for this model." }
    },
    sources: ['https://ai.ugreen.com/products/ugreen-nasync-dxp2800-gt-2-bay-nas-storage', 'https://github.com/miskcoo/ugreen_leds_controller/issues/122'],
    note: 'Two bays (U.2 capable), two M.2 slots, one 10G LAN port. LEDs work after `cs201x_leds="1"` in leds.cfg (confirmed by a community tester; bay order not confirmed). Case view (front and rear after the product photos, inside after the UGREEN manual); fan control after `/usr/local/emhttp/plugins/ugreen-nas-control/backend/ugreen-nas-fan cs201x confirm` (Chipsea CS201x embedded controller; wiring from the UGREEN driver, confirmed on a device by a community tester).',
    shots: true
} satisfies Model;
