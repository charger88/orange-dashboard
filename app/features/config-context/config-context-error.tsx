import { getMainConfigUrl } from "~/data-providers/configs-provider";
import { ErrorMessage } from "~/components/error-message";

export function ConfigContextError({ message }: { message: string } ) {
    let url: string | null = null;
    try {
        url = getMainConfigUrl();
    } catch (e) {
        console.warn(e);
    }
    const configExample = JSON.stringify({
      "name": "{My dashboards}",
      "dashboards": {
        "{main-dashboard}": "{Main dashboard}"
      },
    }, null, 2);
    return (
      <ErrorMessage title="Configuration error" message={message}>
        {!url && (<p>Please define the URL of your config server by setting <code> VITE_API_CONFIG_URL </code> in your <code>.env</code> file before building the project.</p>)}
        {url && (<p>Your configuration file should be available at: <strong>{url.toString()}</strong></p>)}
        <p>Here is an example of the configuration file you should provide:</p>
        <pre className="w-full p-4 overflow-x-auto"><code>{configExample}</code></pre>
      </ErrorMessage>
    );
}
