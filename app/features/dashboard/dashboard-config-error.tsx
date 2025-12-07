import { ErrorMessage } from "~/components/error-message";
import { Link } from "react-router";

export function DashboardConfigError() {
    const configExample = JSON.stringify({
      "name": "{Main dashboard}",
      "gauges": [],
    }, null, 2);
    return (
      <ErrorMessage title="Configuration error" message="Something went wrong while loading the configuration.">
        <p>Here is an example of the configuration file you should provide:</p>
        <pre className="w-full p-4 overflow-x-auto"><code>{configExample}</code></pre>
        <p>To create configs for <code>gauges</code> you can use <Link to={`/`}>{"Gauge config creator"}</Link>.</p>
      </ErrorMessage>
    );
}
