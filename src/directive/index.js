import hasRole from './permission/hasRole'
import hasPermi from './permission/hasPermi'
import inputDirective from './input/inputDirective'

export default function directive(app){
  app.directive('hasRole', hasRole)
  app.directive('hasPermi', hasPermi)
  Object.keys(inputDirective).forEach(key => {
    app.directive(key, inputDirective[key])
  })
}