import { createComputed } from 'solid-js'
import { marked } from 'marked'
import DOMPurify from 'dompurify'
import { useStore } from '../../store/storeContext'
import { useRouter } from '../../routeContext'

import { IArticle, IProfile } from '../../api/RealWorldApi'
import { FavoriteButton } from '../../components/FavoriteButton'
import { FollowingButton } from '../../components/FollowingButton'

interface IArticleProps {
  slug: string
}

export default ({ slug }: IArticleProps) => {
  const [store, { unmakeFavorite, makeFavorite, loadProfile, unfollow, follow }] = useStore()
  const { setLocation } = useRouter()
  const article = store.articles[slug]

  const canModify = () => store.currentUser && store.currentUser.username === article.author.username

  createComputed(() => loadProfile(article.author.username))

  const renderMarkdown = (article: IArticle): string => {
    if (article) {
      const html = marked(article?.body, { mangle: false, headerIds: false })
      return DOMPurify.sanitize(html)
    }
    return ''
  }

  const onClickFavorite = (article: IArticle, e: InputEvent) => {
    e.preventDefault()
    if (store.token){
      const slug: string = article.slug
      article.favorited ? unmakeFavorite(slug) : makeFavorite(slug)
    }
    else {
      setLocation('login')
    }


  }

  const onClickFollow = (ev: InputEvent) => {
    ev.preventDefault()
    const promise = store.profile.following ? unfollow() : follow()
  }

  return (
    <div class="article-page">
      <div class="banner">
        <div class="container">
          <h1>{article?.title}</h1>
        </div>
      </div>
      <div class="container page">
        <div class="row article-content">
          <div class="col-xs-12">
            <div innerHTML={renderMarkdown(article)} />
            <ul class="tag-list">
              {article.tagList.map(tag => (
                <li class="tag-default tag-pill tag-outline">{tag}</li>
              ))}
            </ul>
          </div>
        </div>
        <hr />
        <div class="article-actions">
          <div class="article-meta">
            <a href="">
              <img src={article.author.image} />
            </a>
            <div class="info">
              <a href="" class="author">
                {article.author.username}
              </a>
              <span class="date" textContent={/*@once*/ new Date(article.createdAt).toDateString()} />
            </div>
            <FollowingButton profile={store.profile} onClick={onClickFollow} />
            &nbsp;
            <FavoriteButton article={article} title={'Favorite Article'} onClick={onClickFavorite} />
          </div>
        </div>
      </div>
    </div>
  )
}
