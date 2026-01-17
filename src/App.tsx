import { lazy, createSignal, createComputed, Match, Switch, Show, Suspense } from 'solid-js'

import { useRouter } from './routeContext'
import { useStore } from './store/storeContext'

import NavBar from './components/NavBar'
import Article from './pages/Article/Article'

import { logger } from './utils/logger'

// logger.info = function() {}

export const App = () => {
  const [store, { pullUser }] = useStore()
  const [appLoaded, setAppLoaded] = createSignal(false)
  const { match, getParams } = useRouter()

  logger.info('Starting %s', 99)

  if (!store.token) setAppLoaded(true)
  else {
    pullUser()
    createComputed(() => store.currentUser && setAppLoaded(true))
  }

  return (
    <div data-testid="container">
      <NavBar />
      <Show when={appLoaded()} fallback={<div class="container loader"></div>}>
        <Suspense>
          <Switch>
            <Match when={match('article', /^article\/(.*)/)}>
              <Article {...getParams()} />
            </Match>
          </Switch>
        </Suspense>
      </Show>
    </div>
  )
}
