type RouteHandler = (params: Record<string, string>) => void;

interface Route {
  pattern: RegExp;
  paramNames: string[];
  handler: RouteHandler;
}

export class Router {
  private routes: Route[] = [];
  private notFoundHandler: (() => void) | null = null;

  addRoute(path: string, handler: RouteHandler): void {
    // Convert path pattern to regex
    // e.g., '/superset/:id' becomes /^\/superset\/([^/]+)$/
    const paramNames: string[] = [];
    const regexPattern = path
      .replace(/:([^/]+)/g, (_, paramName) => {
        paramNames.push(paramName);
        return '([^/]+)';
      })
      .replace(/\//g, '\\/');

    this.routes.push({
      pattern: new RegExp(`^${regexPattern}$`),
      paramNames,
      handler,
    });
  }

  setNotFound(handler: () => void): void {
    this.notFoundHandler = handler;
  }

  start(): void {
    window.addEventListener('hashchange', () => this.handleRoute());
    this.handleRoute();
  }

  navigate(path: string): void {
    window.location.hash = path;
  }

  private handleRoute(): void {
    const hash = window.location.hash.slice(1) || '/';

    for (const route of this.routes) {
      const match = hash.match(route.pattern);
      if (match) {
        const params: Record<string, string> = {};
        for (let i = 0; i < route.paramNames.length; i++) {
          params[route.paramNames[i]] = match[i + 1];
        }
        route.handler(params);
        return;
      }
    }

    if (this.notFoundHandler) {
      this.notFoundHandler();
    }
  }
}

export const router = new Router();
