#!/bin/bash

# This script is executed from Xcode to start the React packager for Debug
# targets.

THIS_DIR=$(cd -P "$(dirname "$(readlink "${BASH_SOURCE[0]}" || echo "${BASH_SOURCE[0]}")")" && pwd)

export RCT_METRO_PORT="${RCT_METRO_PORT:=8081}"
echo "export RCT_METRO_PORT=${RCT_METRO_PORT}" > "${SRCROOT}/../../node_modules/react-native/scripts/.packager.env"

if [[ "$CONFIGURATION" = "Debug" ]]; then
<<<<<<< HEAD:ios/scripts/run-packager.sh
  if nc -w 5 -z localhost${RCT_METRO_PORT} ; then
    if ! curl -s "http://localhost:${RCT_METRO_PORT}/status" | grep -q "packager-status:running" ; then
=======
  if nc -w 5 -z 172.17.20.127 ${RCT_METRO_PORT} ; then
    if ! curl -s "http://172.17.20.127:${RCT_METRO_PORT}/status" | grep -q "packager-status:running" ; then
>>>>>>> 25a63ef5a1e30b5383d6c4bf15e62df3cb23161e:FRONTED/ios/scripts/run-packager.sh
      echo "Port ${RCT_METRO_PORT} already in use, packager is either not running or not running correctly"
      exit 2
    fi
  else
    open -g "$THIS_DIR/run-packager-helper.command" || echo "Can't start packager automatically"
  fi
fi
