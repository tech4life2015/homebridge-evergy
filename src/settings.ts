/** Must match `pluginAlias` in config.schema.json. */
export const PLATFORM_NAME = 'Evergy';

/** Must match `name` in package.json. */
export const PLUGIN_NAME = 'homebridge-evergy';

/** Folder for saved usage, inside the Homebridge storage folder. */
export const DATA_DIRECTORY = 'homebridge-evergy';

/** Evergy only serves Kansas and Missouri, and reports every read in Central time. */
export const TIME_ZONE = 'America/Chicago';
