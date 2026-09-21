import {GET,POST,DELETE} from '../app/api/[...path]/route';
export default {fetch(request:Request){return request.method==='GET'?GET(request):request.method==='DELETE'?DELETE(request):POST(request);}};
