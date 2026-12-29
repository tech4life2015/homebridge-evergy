/** Must match `pluginAlias` in config.schema.json. */
export const PLATFORM_NAME = 'Evergy';

/** Must match `name` in package.json. */
export const PLUGIN_NAME = 'homebridge-evergy';

/** Folder for saved usage, inside the Homebridge storage folder. */
export const DATA_DIRECTORY = 'homebridge-evergy';

/** Evergy only serves Kansas and Missouri, and reports every read in Central time. */
export const TIME_ZONE = 'America/Chicago';

/** The plugin that replaces this one, and where its switch steps are. */
export const REPLACEMENT = 'homebridge-opower';
export const SWITCH_STEPS = 'https://github.com/tech4life2015/homebridge-evergy#moving-to-homebridge-opower';
