/**
 * English copy for ESPRESSO LAB. Geometry and mechanical relationships stay in
 * parts.js; this module only overrides the prose and workflow wording.
 */
import {
  SYSTEMS as BASE_SYSTEMS,
  PARTS as BASE_PARTS,
  RELATIONS as BASE_RELATIONS,
  WORKFLOW as BASE_WORKFLOW,
} from "./parts.js";

const EN = {
  tank: {
    what: "The transparent water reservoir mounted on the left side of the machine.",
    role: "Holds cold brewing water and feeds the vibration pump through a bottom outlet.",
    how: "The tank itself generates no pressure. When the pump runs, atmospheric water is drawn through the blue cold-water line from the bottom outlet to the pump inlet. Used return or relief water travels back to the tank or drip tray through a separate line.",
    connects: ["Tank → cold-water line → vibration pump inlet", "OPV return / 3-way relief → return line → tank or drip tray"],
    when: "Supplies water whenever brewing starts and the pump draws; it stops feeding after brewing, though return water may briefly flow back during pressure release.",
  },
  pump: {
    what: "A compact solenoid-driven vibration pump inside the machine that pressurizes water; it looks like a short steel sleeve.",
    role: "Converts electrical energy into a rapid reciprocating motion that pushes water from the tank, through the valves and boiler, to the group head.",
    how: "A solenoid drives an internal piston back and forth. One-way valves at the inlet and outlet rectify this motion: the piston draws water on the backstroke and pushes it out on the forward stroke. It delivers flow and pressure up to its limit; actual brew pressure is set by the downstream OPV and puck resistance.",
    connects: ["Inlet: cold-water line ← tank", "Outlet: pressure line → OPV inlet", "Electrical: switched by the panel / brew command"],
    when: "Starts immediately when the brew lever is lowered or brew begins; runs until the target yield, manual stop, or a fault.",
  },
  boiler: {
    what: "A copper-colored hot-water vessel at the rear, wrapped with a heating band and fitted with a temperature probe.",
    role: "Heats cold water from the pump and stores it at a controlled temperature (roughly 93°C in this teaching model) for brewing.",
    how: "A simplified single-boiler model: water is heated inside the vessel and heat crosses the wall into the water. The copper body, external heating band, sight glass and temperature probe form the thermal system. Boiling bubbles are not normal operation: 93°C is below the boiling point at atmospheric pressure, so bubbles in the sight glass only illustrate convection.",
    connects: ["Inlet: cold water after the OPV", "Outlet: hot-water line → 3-way solenoid → group head", "Related: heating element attached to the vessel; temperature probe in the lower body"],
    when: "Maintains temperature on standby. Cold inflow causes a brief drop during brewing; the probe and controller restore heat. It remains on standby rather than switching with each brew.",
  },
  heating: {
    what: "An orange-copper ring-shaped heating band wrapped around the outside of the boiler.",
    role: "Turns electrical energy into heat and warms the water in the boiler.",
    how: "Current through a resistive element produces heat, which conducts through the vessel wall into the water. A temperature sensor reports water temperature to a controller, which decides when heating continues, holding the boiler near its set point.",
    connects: ["Mounted on the outer boiler wall", "Regulated by the temperature sensor and controller"],
    when: "Cycles on and off on standby to hold temperature; heating increases when cold brew water enters and returns to maintenance as temperature recovers.",
  },
  sensor: {
    what: "A small probe in the lower part of the boiler with a signal wire.",
    role: "Measures boiler water temperature, reports it to the controller, and supplies the panel readout.",
    how: "A common NTC thermistor changes resistance with temperature; the controller converts that change into a temperature. It is not a heater: it only senses temperature, and the controller uses it to decide when the heating element runs.",
    connects: ["Probe contacts the lower boiler", "Signal wire → controller → heating element and panel display"],
    when: "Always active. Monitors temperature before, during and after brewing; it does not switch with the pump.",
  },
  opv: {
    what: "A brass spring-loaded valve near the pump outlet with an adjustable cap.",
    role: "Caps maximum brew pressure and diverts excess water back to the tank.",
    how: "A spring holds the poppet on its seat. When pump pressure tries to exceed the set point (9 bar default in this model), water lifts the poppet and some flow escapes through the return port. When pressure falls, the spring reseats it. The pump's nominal 15 bar rating is only its capability, not the pressure actually applied to the puck.",
    connects: ["Inlet ← pump pressure line", "Outlet → boiler / hot-water outlet line", "Return port → blue return line → tank"],
    when: "Opens as brew pressure approaches or exceeds the set point; may remain slightly open while regulating; closes when stopped or unloaded by the 3-way valve.",
  },
  threeWay: {
    what: "A small solenoid diverter valve between boiler and group head, shown as a coil and compact valve body in the teaching cutaway.",
    role: "Switches between two paths: delivering hot water to the group head, and draining the group head after brewing.",
    how: "Energizing the coil shifts an internal valve element so the group head connects to the hot-water path. When brewing stops, the coil de-energizes and the valve switches, isolating the group head from pressure and connecting it to a low-resistance relief/return path, releasing pressure quickly. It is the key to post-brew pressure release, not just a normal on/off tap.",
    connects: ["Hot-water path from pump/boiler", "Hot-water outlet to group head", "Low-resistance relief/return → return line or drip tray"],
    when: "Feeds hot water during brewing; switches to the relief path the instant brewing ends and stays there until the next brew.",
  },
  group: {
    what: "The large metal head above the portafilter, where the machine meets the filter basket.",
    role: "Collects and distributes hot water evenly across the puck, withstands brew pressure, and locks the portafilter in place.",
    how: "Hot water from the 3-way valve enters an internal chamber; the shower screen below disperses it. The thick metal body absorbs and releases heat, helping hold water temperature stable as it enters the puck. The portafilter's ears rotate and lock beneath it.",
    connects: ["Above: hot-water line / 3-way valve", "Below: shower screen → puck → filter basket", "Below outer rim: bayonet lugs and gasket", "Top: brew-lever mount (operator switch)"],
    when: "Receives hot water throughout the brew. After stopping, the 3-way valve routes residual water out through its internal passage.",
  },
  shower: {
    what: "A perforated metal screen or thin plate under the group head.",
    role: "Spreads the group's stream of hot water into many fine, even jets across the puck surface.",
    how: "The holes add distribution resistance so flow near the center and edge becomes more uniform. If fines or scale block some holes, water favors others, increasing local erosion and channeling.",
    connects: ["Above: directly against the group-head outlet chamber", "Below: directly against the top of the puck"],
    when: "Works whenever hot water passes the group head; a purely mechanical distribution part with no switch of its own.",
  },
  puck: {
    what: "A compact porous bed of coffee grounds after tamping inside the filter basket.",
    role: "Where extraction actually happens: pressurized hot water passes through the spaces between particles and carries soluble compounds into the cup.",
    how: "The puck is a porous medium, not a solid plug. Finer grind, larger dose, deeper bed or harder tamping reduce pore size and raise resistance, lowering flow. Uneven distribution creates low-resistance shortcuts (channels) where water rushes through while other areas stay under-extracted.",
    connects: ["Above: hot water from the shower screen", "Sides and below: filter basket (screen holes)", "Extract → basket base → coffee spouts"],
    when: "Wetted and swells during pre-infusion, then is continuously permeated during extraction. Remains in the basket after stopping until removed for cleaning.",
  },
  basket: {
    what: "A metal cup set into the portafilter head, with many fine filter holes in its base.",
    role: "Holds the coffee bed and withstands tamping and brew pressure while letting only brewed coffee through the bottom holes.",
    how: "The basket's diameter, depth and base-hole pattern set puck geometry and flow resistance. It filters without letting grounds through: coffee particles stay inside while liquid passes between them and exits through the base holes toward the spouts below.",
    connects: ["Above: shower screen, group head", "Inside: holds the puck", "Below: coffee spouts / dual outlets", "Outside: locks into the portafilter head"],
    when: "Enters service when dosed; holds pressure throughout brewing; removed with the portafilter for cleaning after stopping.",
  },
  portafilter: {
    what: "A metal handle head with a wooden grip that holds the filter basket.",
    role: "Locks the basket tightly beneath the group head so hot water can only pass through the puck inside; the wooden grip insulates the user's hand.",
    how: "Lugs on the metal head turn into the group-head bayonet and compress the gasket to form a pressure boundary. The basket sits inside the head and coffee flows from its base to the spouts. The wooden grip is outside the water path and only provides insulation and leverage.",
    connects: ["Above: locks into the group-head bayonet", "Inside: holds the basket and puck", "Below: coffee spouts (dual outlets)"],
    when: "Locked in by the barista during dosing; stays in place throughout brewing; removed to knock out the puck and rinse before the next shot.",
  },
  spouts: {
    what: "A split metal outlet below the basket; two short channels are visible in the drawing.",
    role: "Divides brewed coffee into two streams that flow steadily into the glass below.",
    how: "Coffee leaving the basket base collects in the portafilter's lower channel and exits through two spout openings. The streams narrow under surface tension. In the simulation, cup mass is exactly the time integral of inlet flow, and the liquid level rises with true cumulative yield.",
    connects: ["Upstream: basket base holes and portafilter channel", "Downstream: two coffee streams → glass (external vessel)"],
    when: "Flows only while coffee is being expelled from the puck; after the pump stops, it ends when the remaining drips finish.",
  },
  returnLine: {
    what: "Blue plumbing that carries excess water away, including the OPV return branch and the 3-way valve relief branch (the latter shown as a simplified auxiliary line in this teaching model).",
    role: "Gives water that never reached the puck, and residual group-head water after stopping, somewhere safe to go instead of trapping uncontrolled pressure or volume.",
    how: "It has no valve element of its own. When the OPV lifts, excess pressure water exits through its return port. When the 3-way valve shifts to relief, residual group-head pressure water returns through a separate branch to a safe low-pressure path or drip tray. Each branch must connect to the correct valve port and must not merge with the cold-water inlet line.",
    connects: ["OPV return port → tank / safe return", "3-way solenoid relief port → return line / drip tray", "Origin can sit beside the upper air cavity of the cold-water tank"],
    when: "May carry flow whenever the OPV opens; works visibly during the 3-way valve's post-brew relief stage. Return flow is usually small during stable extraction.",
  },
  gauge: {
    what: "A circular dial on the front panel, scaled 0–15 bar with a red mark at the 9 bar default limit.",
    role: "Converts water-path pressure into a readable needle angle so the operator can see the pressure in the pump/brew circuit.",
    how: "A Bourdon tube or equivalent pressure-sensing element deflects under pressure and drives the needle through a linkage. It is an indicator, not a controller: the OPV actually limits pressure, and real brew pressure also depends on puck resistance and pump capability.",
    connects: ["Pressure tap to the pump/brew pressure circuit (shown near the OPV/pressure plane)", "Dial and needle are display only; not directly connected to the basket outlet"],
    when: "Shows pressure whenever the circuit is pressurized: rises at start, settles after the OPV opens or the puck limits flow, and returns to zero after relief.",
  },
  brewLever: {
    what: "A lever with a copper grip on top of the group head, mounted on the same brass base.",
    role: "The human-to-machine switch: raising or lowering it tells the control circuit when to start or stop a shot.",
    how: "In this simplified teaching structure, the lever does not directly pump water by hand. Its rotation triggers a microswitch or position signal below, and the controller starts the vibration pump. The preserved real revolute joint keeps it rotating around the same brass pivot: down at its lower stop, back up to reset.",
    connects: ["Pivot: fixed top mount on the group head", "Signal: controller → vibration pump / 3-way valve", "Related: panel and pressure gauge provide operating feedback"],
    when: "Pressing down starts the shot; reaching the target or lifting it commands a stop, after which the 3-way valve releases pressure.",
  },
};

const WORKFLOW_EN = [
  { label: "01 Fill", title: "The tank feeds cold water into the inlet line", text: "Before the pump starts, water simply rests in the tank. The line connects it to the pump inlet so water can reach the pump without pressure." },
  { label: "02 Pressurize", title: "The vibration pump drives pressurized flow", text: "Lowering the brew lever starts the pump. Internal check valves rectify its reciprocation into one-way flow; outlet pressure begins to rise toward the OPV." },
  { label: "03 Heat", title: "The boiler warms and stabilizes the water", text: "A heating band raises boiler temperature while a probe feeds the controller. Cold inflow briefly lowers temperature, then heating recovers; on standby it holds the set point." },
  { label: "04 Limit & Route", title: "OPV caps pressure; the 3-way valve feeds the group head", text: "As pressure nears its setting the OPV lifts and diverts excess water back to the tank. Hot water also passes the 3-way solenoid to the group head. 9 bar is the default setting, not a universal machine constant." },
  { label: "05 Extract", title: "Hot water crosses the puck and becomes coffee", text: "The shower screen spreads hot water over the puck, and pressure drives it through 18 g of coffee. Grind, dose and tamp set resistance; brewed coffee exits the basket base and flows from the dual spouts into the cup." },
  { label: "06 Stop & Relieve", title: "Pump stops; the 3-way valve releases pressure", text: "Lifting the brew lever stops the pump. The 3-way valve switches the group head from supply to relief, residual pressure escapes through the return line or drip tray, the gauge returns to zero, and the spent puck stays in the basket." },
];

export const SYSTEMS = BASE_SYSTEMS;
export const PARTS = BASE_PARTS.map(part => ({ ...part, ...EN[part.id] }));
export const PART_BY_ID = Object.fromEntries(PARTS.map(part => [part.id, part]));
export const RELATIONS = BASE_RELATIONS;
export const WORKFLOW = BASE_WORKFLOW.map((stage, index) => ({ ...stage, ...WORKFLOW_EN[index] }));
