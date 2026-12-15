// The tabs of the Java Edition creative inventory, in order, from CreativeModeTabs.java of Java Edition 26.4.
// IDs are Java's; javaCreativeGroups() turns them into Bedrock IDs and leaves out what Bedrock does not have.
// "*_x" stands for x in all 16 colours, "~x" for x and its weathered copper states, and "~~x" for the waxed ones.
// Where Java shows only the unwaxed copper states, Bedrock's waxed ones follow them, so they are not left at the end.
// "|" ends a group, where the words alone would join two, and "+x" joins x to the group before it, where they would not.

const COLORS = [
  "white",
  "light_gray",
  "gray",
  "black",
  "brown",
  "red",
  "orange",
  "yellow",
  "lime",
  "green",
  "cyan",
  "light_blue",
  "blue",
  "purple",
  "magenta",
  "pink",
];

const WOODS = [
  "oak",
  "spruce",
  "birch",
  "jungle",
  "acacia",
  "dark_oak",
  "mangrove",
  "cherry",
  "pale_oak",
  "poplar",
];
const woodSet = (/** @type {string} */ wood) =>
  ["log", "wood"]
    .map((part) => `${wood}_${part}`)
    .concat(["log", "wood"].map((part) => `stripped_${wood}_${part}`))
    .concat(
      [
        "planks",
        "stairs",
        "slab",
        "fence",
        "fence_gate",
        "door",
        "trapdoor",
        "pressure_plate",
        "button",
      ].map((part) => `${wood}_${part}`),
    )
    .join(" ");
const netherWoodSet = (/** @type {string} */ wood) =>
  `${wood}_stem ${wood}_hyphae stripped_${wood}_stem stripped_${wood}_hyphae ` +
  [
    "planks",
    "stairs",
    "slab",
    "fence",
    "fence_gate",
    "door",
    "trapdoor",
    "pressure_plate",
    "button",
  ]
    .map((part) => `${wood}_${part}`)
    .join(" ");

const COPPER_FAMILIES =
  "copper_block chiseled_copper copper_grate cut_copper cut_copper_stairs cut_copper_slab copper_bars copper_door copper_trapdoor copper_bulb copper_chain";

const TABS = [
  // Building blocks
  [
    ...WOODS.map(woodSet),
    "bamboo_block stripped_bamboo_block bamboo_planks bamboo_mosaic bamboo_stairs bamboo_mosaic_stairs bamboo_slab bamboo_mosaic_slab bamboo_fence bamboo_fence_gate bamboo_door bamboo_trapdoor bamboo_pressure_plate bamboo_button",
    netherWoodSet("crimson"),
    netherWoodSet("warped"),
    "stone stone_stairs stone_slab stone_pressure_plate stone_button cobblestone cobblestone_stairs cobblestone_slab cobblestone_wall mossy_cobblestone mossy_cobblestone_stairs mossy_cobblestone_slab mossy_cobblestone_wall smooth_stone smooth_stone_slab",
    "stone_bricks cracked_stone_bricks stone_brick_stairs stone_brick_slab stone_brick_wall chiseled_stone_bricks mossy_stone_bricks mossy_stone_brick_stairs mossy_stone_brick_slab mossy_stone_brick_wall",
    "granite granite_stairs granite_slab granite_wall polished_granite polished_granite_stairs polished_granite_slab diorite diorite_stairs diorite_slab diorite_wall polished_diorite polished_diorite_stairs polished_diorite_slab andesite andesite_stairs andesite_slab andesite_wall polished_andesite polished_andesite_stairs polished_andesite_slab",
    "deepslate cobbled_deepslate cobbled_deepslate_stairs cobbled_deepslate_slab cobbled_deepslate_wall chiseled_deepslate polished_deepslate polished_deepslate_stairs polished_deepslate_slab polished_deepslate_wall deepslate_bricks cracked_deepslate_bricks deepslate_brick_stairs deepslate_brick_slab deepslate_brick_wall deepslate_tiles cracked_deepslate_tiles deepslate_tile_stairs deepslate_tile_slab deepslate_tile_wall reinforced_deepslate",
    "tuff tuff_stairs tuff_slab tuff_wall chiseled_tuff polished_tuff polished_tuff_stairs polished_tuff_slab polished_tuff_wall tuff_bricks tuff_brick_stairs tuff_brick_slab tuff_brick_wall chiseled_tuff_bricks",
    "bricks brick_stairs brick_slab brick_wall packed_mud mud_bricks mud_brick_stairs mud_brick_slab mud_brick_wall resin_bricks resin_brick_stairs resin_brick_slab resin_brick_wall chiseled_resin_bricks",
    "sandstone sandstone_stairs sandstone_slab sandstone_wall chiseled_sandstone smooth_sandstone smooth_sandstone_stairs smooth_sandstone_slab cut_sandstone cut_sandstone_slab red_sandstone red_sandstone_stairs red_sandstone_slab red_sandstone_wall chiseled_red_sandstone smooth_red_sandstone smooth_red_sandstone_stairs smooth_red_sandstone_slab cut_red_sandstone cut_red_sandstone_slab",
    "cinnabar cinnabar_stairs cinnabar_slab cinnabar_wall chiseled_cinnabar polished_cinnabar polished_cinnabar_stairs polished_cinnabar_slab polished_cinnabar_wall cinnabar_bricks cinnabar_brick_stairs cinnabar_brick_slab cinnabar_brick_wall",
    "sulfur sulfur_stairs sulfur_slab sulfur_wall chiseled_sulfur polished_sulfur polished_sulfur_stairs polished_sulfur_slab polished_sulfur_wall sulfur_bricks sulfur_brick_stairs sulfur_brick_slab sulfur_brick_wall",
    "packed_ice packed_ice_bricks packed_ice_brick_stairs packed_ice_brick_slab packed_ice_brick_wall chiseled_packed_ice snow snow_block snow_bricks snow_brick_stairs snow_brick_slab snow_brick_wall",
    "calcite calcite_pillar calcite_stairs calcite_slab calcite_wall polished_calcite polished_calcite_stairs polished_calcite_slab polished_calcite_wall polished_calcite_bricks polished_calcite_brick_stairs polished_calcite_brick_slab polished_calcite_brick_wall",
    "sea_lantern prismarine prismarine_stairs prismarine_slab prismarine_wall prismarine_bricks prismarine_brick_stairs prismarine_brick_slab dark_prismarine dark_prismarine_stairs dark_prismarine_slab",
    "netherrack nether_bricks cracked_nether_bricks nether_brick_stairs nether_brick_slab nether_brick_wall nether_brick_fence chiseled_nether_bricks red_nether_bricks red_nether_brick_stairs red_nether_brick_slab red_nether_brick_wall",
    "basalt smooth_basalt polished_basalt blackstone gilded_blackstone blackstone_stairs blackstone_slab blackstone_wall chiseled_polished_blackstone polished_blackstone polished_blackstone_stairs polished_blackstone_slab polished_blackstone_wall polished_blackstone_pressure_plate polished_blackstone_button polished_blackstone_bricks cracked_polished_blackstone_bricks polished_blackstone_brick_stairs polished_blackstone_brick_slab polished_blackstone_brick_wall",
    "end_stone end_stone_bricks end_stone_brick_stairs end_stone_brick_slab end_stone_brick_wall purpur_block purpur_pillar purpur_stairs purpur_slab",
    "coal_block emerald_block lapis_block amethyst_block redstone_block quartz_block quartz_stairs quartz_slab chiseled_quartz_block quartz_bricks quartz_pillar smooth_quartz smooth_quartz_stairs smooth_quartz_slab",
    "iron_block iron_bars iron_door iron_trapdoor heavy_weighted_pressure_plate iron_chain gold_block light_weighted_pressure_plate diamond_block netherite_block",
    COPPER_FAMILIES.split(" ")
      .map((family) => `| ~${family} ~~${family}`)
      .join(" "),
  ],
  // Coloured blocks
  [
    "*_wool *_wool_stairs *_wool_slab *_carpet terracotta *_terracotta *_concrete *_concrete_stairs *_concrete_slab *_concrete_powder *_glazed_terracotta",
    "glass tinted_glass *_stained_glass glass_pane *_stained_glass_pane shulker_box *_shulker_box *_bed *_cushion candle *_candle *_banner",
  ],
  // Natural blocks
  [
    "grass_block podzol mycelium dirt_path dirt coarse_dirt rooted_dirt farmland mud clay gravel sand sandstone red_sand red_sandstone ice packed_ice blue_ice brittle_ice icicle ice_crystal snow_block snow moss_block moss_carpet pale_moss_block pale_moss_carpet pale_hanging_moss",
    "stone deepslate granite diorite andesite calcite tuff dripstone_block pointed_dripstone prismarine cinnabar sulfur sulfur_spike potent_sulfur magma_block obsidian crying_obsidian netherrack crimson_nylium warped_nylium soul_sand soul_soil bone_block blackstone basalt smooth_basalt end_stone",
    "coal_ore deepslate_coal_ore emerald_ore deepslate_emerald_ore lapis_ore deepslate_lapis_ore redstone_ore deepslate_redstone_ore iron_ore deepslate_iron_ore copper_ore deepslate_copper_ore gold_ore deepslate_gold_ore diamond_ore deepslate_diamond_ore nether_gold_ore nether_quartz_ore ancient_debris raw_iron_block raw_copper_block raw_gold_block glowstone amethyst_block budding_amethyst small_amethyst_bud medium_amethyst_bud large_amethyst_bud amethyst_cluster",
    "oak_log spruce_log birch_log jungle_log acacia_log dark_oak_log mangrove_log mangrove_roots muddy_mangrove_roots cherry_log pale_oak_log poplar_log mushroom_stem crimson_stem warped_stem",
    "oak_leaves spruce_leaves birch_leaves jungle_leaves acacia_leaves dark_oak_leaves mangrove_leaves cherry_leaves pale_oak_leaves red_poplar_leaves orange_poplar_leaves yellow_poplar_leaves azalea_leaves flowering_azalea_leaves brown_mushroom_block red_mushroom_block nether_wart_block warped_wart_block shroomlight",
    "oak_sapling spruce_sapling birch_sapling jungle_sapling acacia_sapling dark_oak_sapling mangrove_propagule cherry_sapling pale_oak_sapling poplar_sapling azalea flowering_azalea brown_mushroom red_mushroom shelf_mushroom crimson_fungus warped_fungus",
    "short_grass fern dry_short_grass bush red_shrub dead_bush dandelion poppy blue_orchid allium azure_bluet red_tulip orange_tulip white_tulip pink_tulip oxeye_daisy cornflower lily_of_the_valley torchflower cactus_flower closed_eyeblossom open_eyeblossom wither_rose pink_petals wildflowers leaf_litter spore_blossom firefly_bush",
    "bamboo sugar_cane cactus vine glow_lichen hanging_roots tall_grass large_fern dry_tall_grass sunflower lilac rose_bush peony pitcher_plant big_dripleaf small_dripleaf crimson_roots warped_roots nether_sprouts weeping_vines twisting_vines chorus_plant chorus_flower",
    "frogspawn turtle_egg sniffer_egg dried_ghast wheat_seeds cocoa_beans pumpkin_seeds melon_seeds beetroot_seeds torchflower_seeds pitcher_pod glow_berries sweet_berries nether_wart lily_pad seagrass sea_pickle kelp dried_kelp_block",
    "tube_coral_block brain_coral_block bubble_coral_block fire_coral_block horn_coral_block dead_tube_coral_block dead_brain_coral_block dead_bubble_coral_block dead_fire_coral_block dead_horn_coral_block tube_coral brain_coral bubble_coral fire_coral horn_coral dead_tube_coral dead_brain_coral dead_bubble_coral dead_fire_coral dead_horn_coral tube_coral_fan brain_coral_fan bubble_coral_fan fire_coral_fan horn_coral_fan dead_tube_coral_fan dead_brain_coral_fan dead_bubble_coral_fan dead_fire_coral_fan dead_horn_coral_fan",
    "sponge wet_sponge melon pumpkin carved_pumpkin jack_o_lantern hay_block bee_nest honeycomb_block slime_block honey_block resin_block ochre_froglight verdant_froglight pearlescent_froglight sculk sculk_vein sculk_catalyst sculk_shrieker sculk_sensor cobweb bedrock",
  ],
  // Functional blocks
  [
    "torch soul_torch copper_torch redstone_torch lantern soul_lantern ~copper_lantern ~~copper_lantern iron_chain ~copper_chain end_rod sea_lantern redstone_lamp ~copper_bulb glowstone shroomlight ochre_froglight verdant_froglight pearlescent_froglight crying_obsidian glow_lichen magma_block",
    "crafting_table stonecutter cartography_table fletching_table smithing_table grindstone loom furnace smoker blast_furnace campfire soul_campfire anvil chipped_anvil damaged_anvil composter note_block jukebox enchanting_table end_crystal brewing_stand cauldron bell beacon conduit lodestone ladder scaffolding bee_nest beehive suspicious_sand suspicious_gravel ~lightning_rod ~~lightning_rod flower_pot decorated_pot armor_stand item_frame glow_item_frame painting",
    "bookshelf chiseled_bookshelf " +
      [...WOODS, "bamboo", "crimson", "warped"]
        .map((wood) => `${wood}_shelf`)
        .join(" ") +
      " lectern tinted_glass",
    [...WOODS, "bamboo", "crimson", "warped"]
      .map((wood) => `${wood}_sign ${wood}_hanging_sign`)
      .join(" "),
    "chest ~copper_chest ~~copper_chest barrel ender_chest shulker_box *_shulker_box respawn_anchor *_bed straw_bed candle *_candle *_banner",
    "skeleton_skull wither_skeleton_skull player_head zombie_head creeper_head piglin_head dragon_head dragon_egg end_portal_frame vault ender_eye ~copper_golem_statue ~~copper_golem_statue infested_stone infested_cobblestone infested_stone_bricks infested_mossy_stone_bricks infested_cracked_stone_bricks infested_chiseled_stone_bricks infested_deepslate",
  ],
  // Redstone blocks
  [
    "redstone redstone_torch redstone_block repeater comparator target ~~copper_bulb lever oak_button stone_button oak_pressure_plate stone_pressure_plate light_weighted_pressure_plate heavy_weighted_pressure_plate sculk_sensor calibrated_sculk_sensor sculk_shrieker amethyst_block white_wool tripwire_hook string lectern daylight_detector",
    "piston sticky_piston slime_block honey_block dispenser dropper crafter hopper chest barrel chiseled_bookshelf oak_shelf furnace trapped_chest jukebox decorated_pot observer note_block composter cauldron",
    "rail powered_rail detector_rail activator_rail minecart hopper_minecart chest_minecart furnace_minecart tnt_minecart oak_chest_boat bamboo_chest_raft oak_door iron_door oak_fence_gate oak_trapdoor iron_trapdoor tnt redstone_lamp bell big_dripleaf armor_stand redstone_ore",
  ],
  // Tools and utilities
  [
    ["wooden", "stone", "copper", "iron", "golden", "diamond", "netherite"]
      .map((material) =>
        ["shovel", "pickaxe", "axe", "hoe"]
          .map((tool) => `${material}_${tool}`)
          .join(" "),
      )
      .join(" "),
    "bucket water_bucket cod_bucket salmon_bucket tropical_fish_bucket pufferfish_bucket axolotl_bucket tadpole_bucket sulfur_cube_bucket lava_bucket powder_snow_bucket milk_bucket",
    "fishing_rod flint_and_steel fire_charge bone_meal shears brush name_tag lead bundle *_bundle compass recovery_compass clock spyglass map writable_book wind_charge ender_pearl ender_eye elytra firework_rocket saddle *_harness carrot_on_a_stick warped_fungus_on_a_stick",
    [...WOODS].map((wood) => `${wood}_boat ${wood}_chest_boat`).join(" ") +
      " bamboo_raft bamboo_chest_raft rail powered_rail detector_rail activator_rail minecart hopper_minecart chest_minecart furnace_minecart tnt_minecart goat_horn",
    "music_disc_13 music_disc_cat music_disc_blocks music_disc_chirp music_disc_far music_disc_mall music_disc_mellohi music_disc_stal music_disc_strad music_disc_ward music_disc_11 music_disc_creator_music_box music_disc_wait music_disc_creator music_disc_precipice music_disc_otherside music_disc_relic music_disc_5 music_disc_pigstep music_disc_tears music_disc_lava_chicken music_disc_bounce music_disc_flurry",
  ],
  // Combat
  [
    ["sword", "spear", "axe"]
      .map((weapon) =>
        ["wooden", "stone", "copper", "iron", "golden", "diamond", "netherite"]
          .map((material) => `${material}_${weapon}`)
          .join(" "),
      )
      .join(" ") + " trident mace shield",
    ["leather", "copper", "chainmail", "iron", "golden", "diamond", "netherite"]
      .map((material) =>
        ["helmet", "chestplate", "leggings", "boots"]
          .map((piece) => `${material}_${piece}`)
          .join(" "),
      )
      .join(" ") +
      " turtle_helmet leather_horse_armor copper_horse_armor iron_horse_armor golden_horse_armor diamond_horse_armor netherite_horse_armor wolf_armor copper_nautilus_armor iron_nautilus_armor golden_nautilus_armor diamond_nautilus_armor netherite_nautilus_armor",
    "totem_of_undying tnt end_crystal snowball ice_ball egg brown_egg blue_egg wind_charge bow crossbow firework_rocket arrow spectral_arrow tipped_arrow",
  ],
  // Food and drinks
  [
    "apple golden_apple enchanted_golden_apple melon_slice sweet_berries glow_berries chorus_fruit carrot golden_carrot potato baked_potato poisonous_potato beetroot golden_dandelion dried_kelp",
    "beef cooked_beef porkchop cooked_porkchop mutton cooked_mutton chicken cooked_chicken rabbit cooked_rabbit cod cooked_cod salmon cooked_salmon tropical_fish pufferfish",
    "bread cookie cake pumpkin_pie rotten_flesh spider_eye mushroom_stew beetroot_soup rabbit_stew suspicious_stew milk_bucket honey_bottle ominous_bottle potion splash_potion lingering_potion",
  ],
  // Ingredients
  [
    "coal charcoal emerald lapis_lazuli amethyst_shard quartz raw_copper raw_iron raw_gold diamond ancient_debris copper_nugget iron_nugget gold_nugget copper_ingot iron_ingot gold_ingot netherite_scrap netherite_ingot",
    "stick flint wheat bone bone_meal string feather snowball ice_ball egg brown_egg blue_egg leather rabbit_hide honeycomb resin_clump ink_sac glow_ink_sac turtle_scute armadillo_scute slime_ball clay_ball prismarine_shard prismarine_crystals nautilus_shell heart_of_the_sea",
    "fire_charge blaze_rod breeze_rod heavy_core nether_star ender_pearl ender_eye shulker_shell popped_chorus_fruit echo_shard disc_fragment_5 *_dye bowl brick nether_brick resin_brick paper book firework_star glass_bottle",
    "nether_wart redstone glowstone_dust gunpowder dragon_breath fermented_spider_eye blaze_powder sugar rabbit_foot glistering_melon_slice spider_eye pufferfish magma_cream golden_carrot ghast_tear turtle_helmet phantom_membrane",
    "field_masoned_banner_pattern bordure_indented_banner_pattern flower_banner_pattern creeper_banner_pattern skull_banner_pattern mojang_banner_pattern globe_banner_pattern piglin_banner_pattern flow_banner_pattern guster_banner_pattern",
    "angler_pottery_sherd archer_pottery_sherd arms_up_pottery_sherd blade_pottery_sherd brewer_pottery_sherd burn_pottery_sherd danger_pottery_sherd explorer_pottery_sherd flow_pottery_sherd friend_pottery_sherd guster_pottery_sherd heart_pottery_sherd heartbreak_pottery_sherd howl_pottery_sherd miner_pottery_sherd mourner_pottery_sherd plenty_pottery_sherd prize_pottery_sherd scrape_pottery_sherd sheaf_pottery_sherd shelter_pottery_sherd skull_pottery_sherd snort_pottery_sherd",
    "netherite_upgrade_smithing_template sentry_armor_trim_smithing_template vex_armor_trim_smithing_template wild_armor_trim_smithing_template coast_armor_trim_smithing_template dune_armor_trim_smithing_template wayfinder_armor_trim_smithing_template raiser_armor_trim_smithing_template shaper_armor_trim_smithing_template host_armor_trim_smithing_template ward_armor_trim_smithing_template silence_armor_trim_smithing_template tide_armor_trim_smithing_template snout_armor_trim_smithing_template rib_armor_trim_smithing_template eye_armor_trim_smithing_template spire_armor_trim_smithing_template flow_armor_trim_smithing_template bolt_armor_trim_smithing_template",
    "experience_bottle trial_key ominous_trial_key enchanted_book",
  ],
  // Spawn eggs
  [
    "spawner trial_spawner creaking_heart chicken_spawn_egg cow_spawn_egg pig_spawn_egg sheep_spawn_egg camel_spawn_egg donkey_spawn_egg horse_spawn_egg mule_spawn_egg cat_spawn_egg parrot_spawn_egg wolf_spawn_egg armadillo_spawn_egg bat_spawn_egg bee_spawn_egg fox_spawn_egg goat_spawn_egg llama_spawn_egg ocelot_spawn_egg panda_spawn_egg polar_bear_spawn_egg rabbit_spawn_egg axolotl_spawn_egg cod_spawn_egg dolphin_spawn_egg frog_spawn_egg glow_squid_spawn_egg nautilus_spawn_egg pufferfish_spawn_egg salmon_spawn_egg squid_spawn_egg tadpole_spawn_egg tropical_fish_spawn_egg turtle_spawn_egg allay_spawn_egg mooshroom_spawn_egg sniffer_spawn_egg sulfur_cube_spawn_egg copper_golem_spawn_egg iron_golem_spawn_egg snow_golem_spawn_egg trader_llama_spawn_egg villager_spawn_egg wandering_trader_spawn_egg",
    "bogged_spawn_egg camel_husk_spawn_egg drowned_spawn_egg frostbite_spawn_egg husk_spawn_egg parched_spawn_egg skeleton_spawn_egg skeleton_horse_spawn_egg stray_spawn_egg zombie_spawn_egg zombie_horse_spawn_egg zombie_nautilus_spawn_egg zombie_villager_spawn_egg cave_spider_spawn_egg spider_spawn_egg breeze_spawn_egg creaking_spawn_egg creeper_spawn_egg elder_guardian_spawn_egg guardian_spawn_egg phantom_spawn_egg silverfish_spawn_egg slime_spawn_egg warden_spawn_egg witch_spawn_egg evoker_spawn_egg pillager_spawn_egg ravager_spawn_egg vex_spawn_egg vindicator_spawn_egg blaze_spawn_egg ghast_spawn_egg happy_ghast_spawn_egg hoglin_spawn_egg magma_cube_spawn_egg piglin_spawn_egg piglin_brute_spawn_egg strider_spawn_egg wither_skeleton_spawn_egg zoglin_spawn_egg zombified_piglin_spawn_egg enderman_spawn_egg endermite_spawn_egg shulker_spawn_egg",
  ],
  // Operator utilities, shown in Java only to operators, then the ones only Bedrock has
  [
    "command_block chain_command_block repeating_command_block command_block_minecart jigsaw structure_block structure_void barrier debug_stick",
    "light_block_0 light_block_1 light_block_2 light_block_3 light_block_4 light_block_5 light_block_6 light_block_7 light_block_8 light_block_9 light_block_10 light_block_11 light_block_12 light_block_13 light_block_14 light_block_15",
    "| allow +deny +border_block |",
  ],
];

/** Java IDs that Bedrock names differently; each is tried before the Java ID itself. */
const BEDROCK_NAMES = /** @type {Record<string, string>} */ ({
  dirt_path: "grass_path",
  rooted_dirt: "dirt_with_roots",
  snow: "snow_layer",
  snow_block: "snow",
  magma_block: "magma",
  terracotta: "hardened_clay",
  slime_block: "slime",
  melon: "melon_block",
  jack_o_lantern: "lit_pumpkin",
  cobweb: "web",
  lily_pad: "waterlily",
  dead_bush: "deadbush",
  frogspawn: "frog_spawn",
  nether_quartz_ore: "quartz_ore",
  end_stone_bricks: "end_bricks",
  nether_bricks: "nether_brick",
  nether_brick: "netherbrick",
  red_nether_bricks: "red_nether_brick",
  stone_slab: "normal_stone_slab",
  stone_stairs: "normal_stone_stairs",
  cobblestone_stairs: "stone_stairs",
  oak_door: "wooden_door",
  oak_trapdoor: "trapdoor",
  oak_fence_gate: "fence_gate",
  oak_pressure_plate: "wooden_pressure_plate",
  oak_button: "wooden_button",
  note_block: "noteblock",
  stonecutter: "stonecutter_block",
  item_frame: "frame",
  glow_item_frame: "glow_frame",
  shulker_box: "undyed_shulker_box",
  spawner: "mob_spawner",
  map: "empty_map",
  iron_chain: "chain",
  zombified_piglin_spawn_egg: "zombie_pigman_spawn_egg",
  bricks: "brick_block",
  small_dripleaf: "small_dripleaf_block",
  end_stone_brick_stairs: "end_brick_stairs",
  prismarine_brick_stairs: "prismarine_bricks_stairs",
  powered_rail: "golden_rail",
  flowering_azalea_leaves: "azalea_leaves_flowered",
  dry_short_grass: "short_dry_grass",
  dry_tall_grass: "tall_dry_grass",
  light_gray_glazed_terracotta: "silver_glazed_terracotta",
  // Bedrock has one bed and one banner, which take their colour from data.
  white_bed: "bed",
  white_banner: "banner",
});

/** @param {string} token */
function expand(token) {
  if (token.startsWith("*_")) {
    return COLORS.map((color) => `${color}_${token.slice(2)}`);
  }
  if (token.startsWith("~~")) {
    return weathered(token.slice(2)).map((id) =>
      id === "copper_block" ? "waxed_copper" : `waxed_${id}`,
    );
  }
  if (token.startsWith("~")) return weathered(token.slice(1));
  return [token];
}

/** @param {string} family */
function weathered(family) {
  const name = family === "copper_block" ? "copper" : family;
  return [family, `exposed_${name}`, `weathered_${name}`, `oxidized_${name}`];
}

// The first word tells what a block is made of, once words such as "polished" or a colour are taken off.
const PREFIXES = [
  "stripped",
  "polished",
  "chiseled",
  "cracked",
  "mossy",
  "smooth",
  "cut",
  "cobbled",
  "infested",
  "gilded",
  "waxed",
  "exposed",
  "weathered",
  "oxidized",
];
const MATERIALS = [
  "dark_oak",
  "pale_oak",
  "red_sandstone",
  "red_nether",
  "end_stone",
];
const plain = (/** @type {string} */ word) =>
  word.replace(/(brick|tile)s$/, "$1");

/** @param {string} id */
function firstWord(id) {
  let rest = id;
  for (let changed = true; changed;) {
    changed = false;
    for (const prefix of PREFIXES) {
      if (rest.startsWith(`${prefix}_`)) {
        rest = rest.slice(prefix.length + 1);
        changed = true;
      }
    }
  }
  const material = MATERIALS.find(
    (name) => rest === name || rest.startsWith(`${name}_`),
  );
  if (material) return material;
  // A coloured block is grouped by its whole shape, so wool, wool stairs and wool slabs stay apart.
  const color = COLORS.find((name) => rest.startsWith(`${name}_`));
  if (color) return rest.slice(color.length + 1);
  return plain(rest.split("_")[0]);
}

/** @param {string} id */
const lastWord = (id) =>
  id.startsWith("music_disc_")
    ? "music_disc"
    : plain(id.split("_").at(-1) ?? id);

/** @type {Map<string, string>} */
const firstWords = new Map();
/** @type {Map<string, string>} */
const lastWords = new Map();
const cachedFirstWord = (/** @type {string} */ id) => {
  let word = firstWords.get(id);
  if (word === undefined) firstWords.set(id, (word = firstWord(id)));
  return word;
};
const cachedLastWord = (/** @type {string} */ id) => {
  let word = lastWords.get(id);
  if (word === undefined) lastWords.set(id, (word = lastWord(id)));
  return word;
};

/**
 * Cuts one tab into groups: runs that share their first word (a wood or a stone set) or their last word
 * (all swords, all ores), whichever the first two items of the run share.
 * @param {string[]} ids
 */
function cutIntoGroups(ids) {
  /** @type {string[][]} */
  const groups = [];
  /** @type {((id: string) => string) | undefined} */
  let keyOf;
  for (const id of ids) {
    if (id === "|") {
      groups.push([]);
      keyOf = undefined;
      continue;
    }
    const group = groups.at(-1);
    if (group && id.startsWith("+")) {
      group.push(id.slice(1));
      continue;
    }
    const head = group?.[0];
    if (group && head && keyOf && keyOf(id) === keyOf(head)) {
      group.push(id);
      continue;
    }
    if (group && head && group.length === 1 && !keyOf) {
      keyOf = [cachedFirstWord, cachedLastWord].find(
        (key) => key(id) === key(head),
      );
      if (keyOf) {
        group.push(id);
        continue;
      }
    }
    groups.push([id]);
    keyOf = undefined;
  }
  return groups;
}

/**
 * The groups of the Java creative inventory as Bedrock IDs, keeping only IDs in `known`, each ID once.
 * A generator for system.runJob, which pauses after each tab.
 * @param {Set<string>} known Bedrock IDs, with their namespace.
 * @returns {Generator<void, string[][]>}
 */
export function* javaCreativeGroups(known) {
  const used = new Set();
  /** @param {string} javaId */
  const toBedrock = (javaId) => {
    for (const name of [BEDROCK_NAMES[javaId], javaId]) {
      if (name === undefined) continue;
      const id = `minecraft:${name}`;
      if (known.has(id) && !used.has(id)) return id;
    }
    return undefined;
  };
  /** @type {string[][]} */
  const groups = [];
  for (const sections of TABS) {
    const javaIds = sections.join(" ").split(" ").flatMap(expand);
    for (const group of cutIntoGroups(javaIds)) {
      /** @type {string[]} */
      const ids = [];
      for (const javaId of group) {
        const id = toBedrock(javaId);
        if (!id) continue;
        used.add(id);
        ids.push(id);
      }
      if (ids.length > 0) groups.push(ids);
    }
    yield;
  }
  return groups;
}
