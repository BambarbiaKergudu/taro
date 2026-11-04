const { withXcodeProject } = require("expo/config-plugins");

function withNoScriptSandbox(config) {
  return withXcodeProject(config, (config) => {
    const configurations = config.modResults.pbxXCBuildConfigurationSection();
    for (const key of Object.keys(configurations)) {
      const buildSettings = configurations[key].buildSettings;
      if (buildSettings?.ENABLE_USER_SCRIPT_SANDBOXING !== undefined) {
        buildSettings.ENABLE_USER_SCRIPT_SANDBOXING = "NO";
      }
    }
    return config;
  });
}

module.exports = withNoScriptSandbox;
