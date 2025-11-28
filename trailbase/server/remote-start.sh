#!/bin/bash

# Set Oracle environment
if [ -d /opt/oracle/instantclient_23_7 ]; then
    export ORACLE_HOME=/opt/oracle/instantclient_23_7
    export LD_LIBRARY_PATH=$ORACLE_HOME
elif [ -d /usr/lib/oracle/19.6/client64/lib ]; then
    export ORACLE_HOME=/usr/lib/oracle/19.6/client64
elif [ -d /usr/lib/oracle/12.2/client64/lib ]; then
    export ORACLE_HOME=/usr/lib/oracle/12.2/client64
    export LD_LIBRARY_PATH=$ORACLE_HOME/lib
else
    echo "Oracle not found..."
    exit 1
fi

# Configure shared Node library on the undergrad server
export NODE_PATH=/cs/local/generic/lib/cs304/node_modules

ENV_SERVER_PATH="./.env"

# Update hostname + port for Oracle
sed -i "/^ORACLE_HOST=/c\ORACLE_HOST=dbhost.students.cs.ubc.ca" "$ENV_SERVER_PATH"
sed -i "/^ORACLE_PORT=/c\ORACLE_PORT=1522" "$ENV_SERVER_PATH"

# -------- NEW: Handle user-supplied port argument --------
USER_PORT=$1

if [ -n "$USER_PORT" ]; then
    echo "Port argument detected: $USER_PORT"

    # Validate it's an integer
    if ! [[ "$USER_PORT" =~ ^[0-9]+$ ]]; then
        echo "Error: Port must be a number."
        exit 1
    fi

    # Optional: Check if port is already in use
    if ss -tuln | grep ":$USER_PORT " > /dev/null; then
        echo "Error: Port $USER_PORT is already in use."
        exit 1
    fi

    # Write to .env and launch
    sed -i "/^PORT=/c\PORT=$USER_PORT" "$ENV_SERVER_PATH"
    echo "Using specified PORT=$USER_PORT."
    exec node server.js
    exit 0
fi

# -------- No argument → use auto-find method --------

START=50000
END=60000

for PORT in $(seq $START $END); do
    if ! ss -tuln | grep ":$PORT " > /dev/null; then
        # Reserve port briefly
        nc -l -p $PORT &
        TEMP_PID=$!

        sed -i "/^PORT=/c\PORT=$PORT" "$ENV_SERVER_PATH"
        echo "Auto-selected PORT=$PORT."

        kill "$TEMP_PID"

        exec node server.js
        break
    fi
done
