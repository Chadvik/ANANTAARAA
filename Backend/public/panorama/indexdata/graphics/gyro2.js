/* Minimal krpano plugin stub for the legacy gyro2.js reference.
 * This satisfies krpano's plugin loader while delegating all real
 * motion logic to the custom controller defined in index.html.
 */
function krpanoplugin() {
  var local = this;
  var krpano = null;
  var plugin = null;

  local.name = "gyro2_stub";

  local.registerplugin = function (krpanoInterface, pluginPath, pluginObject) {
    krpano = krpanoInterface;
    plugin = pluginObject || krpano.get(pluginPath);

    if (!plugin) {
      trace("gyro2 stub: plugin object missing");
      return;
    }

    registerAttribute("enabled", false);
    registerAttribute("activated", false);
    registerAttribute("isavailable", true);

    plugin.enable = noop;
    plugin.disable = noop;

    trace("gyro2 stub loaded (custom motion controller active)");
  };

  local.unloadplugin = function () {
    krpano = null;
    plugin = null;
  };

  function registerAttribute(name, defaultValue) {
    if (plugin.registerattribute) {
      plugin.registerattribute(name, defaultValue, getter, setter);
    } else {
      plugin[name] = defaultValue;
    }
  }

  function getter(value) {
    return value;
  }

  function setter(value) {
    return value;
  }

  function noop() {}

  function trace(message) {
    if (krpano && krpano.trace) {
      krpano.trace(0, message);
    }
  }

}

