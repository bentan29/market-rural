export const MACHINE_GROUPS = [
  {
    label: "Tractores",
    items: [
      { value: "tractor", label: "Tractor" },
      { value: "orchard_tractor", label: "Tractor frutero" },
      { value: "forestry_tractor", label: "Tractor forestal" },
      { value: "skidder", label: "Tractor arrastrador forestal" },
    ],
  },
  {
    label: "Cosecha",
    items: [
      { value: "combine_harvester", label: "Cosechadora" },
      { value: "forage_harvester", label: "Picadora de forraje" },
      { value: "grain_header", label: "Cabezal de cosechadora" },
      { value: "corn_header", label: "Cabezal maicero" },
      { value: "platform_header", label: "Plataforma de cosecha" },
      { value: "cotton_picker", label: "Cosechadora de algodón" },
      { value: "sugarcane_harvester", label: "Cosechadora de caña de azúcar" },
      { value: "potato_harvester", label: "Cosechadora de papas" },
      { value: "vegetable_harvester", label: "Cosechadora de hortalizas" },
      { value: "grape_harvester", label: "Vendimiadora" },
    ],
  },
  {
    label: "Siembra y fertilización",
    items: [
      { value: "planter", label: "Sembradora" },
      { value: "air_seeder", label: "Sembradora neumática" },
      { value: "precision_planter", label: "Sembradora de precisión" },
      { value: "drill", label: "Sembradora de granos finos" },
      { value: "fertilizer_spreader", label: "Fertilizadora" },
      { value: "manure_spreader", label: "Esparcidora de estiércol" },
      { value: "slurry_spreader", label: "Esparcidora de purines" },
      { value: "manure_tanker", label: "Cisterna estercolera" },
    ],
  },
  {
    label: "Pulverización y riego",
    items: [
      { value: "sprayer", label: "Pulverizadora" },
      { value: "self_propelled_sprayer", label: "Pulverizadora autopropulsada" },
      { value: "trailer_sprayer", label: "Pulverizadora de arrastre" },
      { value: "orchard_sprayer", label: "Pulverizadora para frutales" },
      { value: "fumigator", label: "Fumigadora" },
      { value: "irrigation_system", label: "Sistema de riego" },
      { value: "water_tanker", label: "Camión cisterna de agua" },
      { value: "agricultural_drone", label: "Dron agrícola" },
    ],
  },
  {
    label: "Aviación agrícola",
    items: [
      { value: "agricultural_airplane", label: "Avioneta agrícola" },
      { value: "utility_airplane", label: "Avioneta de uso general" },
    ],
  },
  {
    label: "Labranza",
    items: [
      { value: "plow", label: "Arado" },
      { value: "disc_harrow", label: "Rastra de discos" },
      { value: "tine_harrow", label: "Rastra de dientes" },
      { value: "cultivator", label: "Cultivador" },
      { value: "chisel_plow", label: "Cincel" },
      { value: "subsoiler", label: "Subsolador" },
      { value: "roller_crimper", label: "Rolo cuchilla" },
      { value: "land_leveler", label: "Niveladora de terreno" },
      { value: "land_plane", label: "Emparejadora de terreno" },
      { value: "disc_ripper", label: "Rastra descompactadora" },
    ],
  },
  {
    label: "Forraje y heno",
    items: [
      { value: "baler", label: "Enfardadora" },
      { value: "round_baler", label: "Rotoenfardadora" },
      { value: "square_baler", label: "Enfardadora prismática" },
      { value: "mower", label: "Segadora" },
      { value: "disc_mower", label: "Segadora de discos" },
      { value: "conditioner_mower", label: "Segadora acondicionadora" },
      { value: "tedder", label: "Acondicionadora de heno" },
      { value: "hay_rake", label: "Rastrillo hilerador" },
      { value: "forage_wagon", label: "Carro forrajero" },
      { value: "forage_mixer", label: "Mezclador de forraje" },
      { value: "feed_mixer_wagon", label: "Mixer vertical u horizontal" },
    ],
  },
  {
    label: "Granos y poscosecha",
    items: [
      { value: "grain_cart", label: "Tolva autodescargable" },
      { value: "feed_grinder", label: "Molino de granos" },
      { value: "grain_cleaner", label: "Limpiadora de granos" },
      { value: "grain_dryer", label: "Secadora de granos" },
      { value: "grain_elevator", label: "Elevador de granos" },
      { value: "grain_conveyor", label: "Cinta transportadora de granos" },
      { value: "auger", label: "Sinfín de granos" },
    ],
  },
  {
    label: "Transporte",
    items: [
      { value: "grain_trailer", label: "Acoplado granelero" },
      { value: "agricultural_trailer", label: "Remolque agrícola" },
      { value: "livestock_trailer", label: "Remolque para ganado" },
    ],
  },
  {
    label: "Camiones",
    items: [
      { value: "truck", label: "Camión" },
      { value: "light_truck", label: "Camión liviano" },
      { value: "tractor_unit", label: "Tractocamión" },
      { value: "dump_truck", label: "Camión volcador" },
      { value: "box_truck", label: "Camión furgón" },
      { value: "flatbed_truck", label: "Camión playo" },
      { value: "stake_truck", label: "Camión con baranda" },
      { value: "refrigerated_truck", label: "Camión frigorífico" },
      { value: "tanker_truck", label: "Camión cisterna" },
      { value: "crane_truck", label: "Camión con hidrogrúa" },
      { value: "tow_truck", label: "Camión de auxilio" },
      { value: "hook_lift_truck", label: "Camión portacontenedores" },
      { value: "concrete_mixer_truck", label: "Camión mixer hormigonero" },
      { value: "concrete_pump_truck", label: "Camión bomba de hormigón" },
      { value: "garbage_truck", label: "Camión recolector" },
      { value: "vacuum_truck", label: "Camión desobstructor" },
      { value: "mining_truck", label: "Camión minero" },
    ],
  },
  {
    label: "Semirremolques y acoplados",
    items: [
      { value: "semi_trailer", label: "Semirremolque" },
      { value: "box_semi_trailer", label: "Semirremolque furgón" },
      { value: "flatbed_semi_trailer", label: "Semirremolque playo" },
      { value: "dump_semi_trailer", label: "Semirremolque volcador" },
      { value: "tanker_semi_trailer", label: "Semirremolque cisterna" },
      { value: "refrigerated_semi_trailer", label: "Semirremolque frigorífico" },
      { value: "lowboy_trailer", label: "Semirremolque cama baja" },
      { value: "container_chassis", label: "Chasis portacontenedor" },
      { value: "car_carrier", label: "Autotransportador" },
      { value: "full_trailer", label: "Acoplado" },
      { value: "b_train", label: "Bitrén" },
    ],
  },
  {
    label: "Carga y construcción",
    items: [
      { value: "loader", label: "Pala cargadora" },
      { value: "wheel_loader", label: "Cargadora frontal" },
      { value: "backhoe_loader", label: "Retroexcavadora" },
      { value: "excavator", label: "Excavadora" },
      { value: "mini_excavator", label: "Miniexcavadora" },
      { value: "bulldozer", label: "Topadora" },
      { value: "motor_grader", label: "Motoniveladora" },
      { value: "skid_steer", label: "Minicargadora" },
      { value: "telehandler", label: "Manipulador telescópico" },
      { value: "forklift", label: "Autoelevador" },
    ],
  },
  {
    label: "Obras viales y áridos",
    items: [
      { value: "road_roller", label: "Rodillo compactador" },
      { value: "plate_compactor", label: "Placa compactadora" },
      { value: "asphalt_paver", label: "Terminadora de asfalto" },
      { value: "asphalt_milling_machine", label: "Fresadora de asfalto" },
      { value: "dumper", label: "Dúmper" },
      { value: "trencher", label: "Zanjadora" },
      { value: "pile_driver", label: "Hincadora de pilotes" },
      { value: "drilling_rig", label: "Perforadora" },
      { value: "rock_crusher", label: "Trituradora de áridos" },
      { value: "screening_plant", label: "Zaranda" },
      { value: "concrete_mixer", label: "Hormigonera" },
      { value: "concrete_pump", label: "Bomba de hormigón" },
    ],
  },
  {
    label: "Grúas y plataformas",
    items: [
      { value: "mobile_crane", label: "Grúa móvil" },
      { value: "crawler_crane", label: "Grúa sobre orugas" },
      { value: "tower_crane", label: "Grúa torre" },
      { value: "boom_lift", label: "Plataforma elevadora articulada" },
      { value: "scissor_lift", label: "Plataforma elevadora tijera" },
    ],
  },
  {
    label: "Generación y equipos",
    items: [
      { value: "generator", label: "Grupo electrógeno" },
      { value: "air_compressor", label: "Compresor de aire" },
      { value: "light_tower", label: "Torre de iluminación" },
      { value: "water_pump", label: "Motobomba" },
    ],
  },
  {
    label: "Ganadería y alambrado",
    items: [
      { value: "livestock_feeder", label: "Distribuidor de alimento para ganado" },
      { value: "cattle_crush", label: "Cepo para ganado" },
      { value: "fence_post_driver", label: "Hincapostes" },
      { value: "post_hole_digger", label: "Ahoyadora" },
    ],
  },
  {
    label: "Forestal y desmalezado",
    items: [
      { value: "forestry_harvester", label: "Cosechadora forestal" },
      { value: "forwarder", label: "Autocargador forestal" },
      { value: "wood_chipper", label: "Chipeadora de madera" },
      { value: "stump_grinder", label: "Trituradora de tocones" },
      { value: "mulcher", label: "Trituradora de restos vegetales" },
      { value: "flail_mower", label: "Desmalezadora de martillos" },
      { value: "rotary_cutter", label: "Rotativa" },
      { value: "brush_cutter", label: "Desmalezadora" },
    ],
  },
  {
    label: "Otros",
    items: [{ value: "other", label: "Otra maquinaria" }],
  },
] as const

export type MachineItem = (typeof MACHINE_GROUPS)[number]["items"][number]
export type MachineType = MachineItem["value"]

//- Una lista con tipo común: evita la unión de tuplas que rompe flatMap
const ALL_GROUPS: readonly { readonly label: string; readonly items: readonly MachineItem[] }[] = MACHINE_GROUPS

const LABEL_BY_VALUE: ReadonlyMap<string, string> = new Map(
  ALL_GROUPS.flatMap((group) => group.items.map((item) => [item.value, item.label] as const)),
)

//- Nombre legible de un tipo. Si el valor no existe (dato viejo), devuelve el valor tal cual
export const getMachineLabel = (value: string): string => LABEL_BY_VALUE.get(value) ?? value