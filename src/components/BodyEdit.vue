 <template>
	 <hr>
	<div style="margin-left: 10px;">
		<el-icon :size="size" :color="color"  style="margin-bottom: 10px; margin-right: 15px" @click="copy">
			<CopyDocument />
		</el-icon>
		<el-tooltip content="格式化">
			<el-icon v-if='lang === "json"' :size="size" :color="color" style="margin-bottom: 10px; margin-right: 15px;" @click="formatJson">
				<Switch />
			</el-icon>
		</el-tooltip>
	</div>
	<div>
		<el-row :gutter="40" v-if="isShowBtn">
			<el-col :span='22'>
				<v-ace-editor :readOnly='readOnly' :options='editOption' v-model:value='dataEdit' :lang='lang' theme='chrome' :style="{height: height}"/>
			</el-col>
			<el-col :span='2' >
				<el-row>
					<el-button type='success' style='float: right; margin-bottom: 15px;' @click="setResult"> 设置用例结果</el-button>
				</el-row>
				<el-row>
					<el-button type='success' style='float: right;margin-bottom: 15px' @click="pushLog"> 追加用例日志</el-button>
				</el-row>
				<el-row>
					<el-button type='success' style='float: right;margin-bottom: 15px;' @click="run_request"> 执行接口请求</el-button>
				</el-row>
				<el-row>
					<ScriptAndParams :bind_case_data='bind_case_data' :value='script_text' :step_index='step_index' :steps='steps' :bind_env_params='bind_env_params' :case_table_data='case_params_data' :func_list='func_list' @update:value="handleUpdateValue($event)"></ScriptAndParams>
				</el-row>
			</el-col>
		</el-row>
		<v-ace-editor v-else :readOnly='readOnly' :options='editOption' v-model:value='dataEdit' :lang='lang' theme='chrome' :style="{height: height}"/>
	</div>
</template>
 

<script>      
import {VAceEditor} from 'vue3-ace-editor';
import { ElMessage, ElMessageBox } from 'element-plus';
import 'ace-builds/src-noconflict/snippets/json';
import 'ace-builds/src-noconflict/mode-json';
import 'ace-builds/src-noconflict/snippets/python';
import 'ace-builds/src-noconflict/mode-python';
import 'ace-builds/src-noconflict/theme-chrome';
import 'ace-builds/src-noconflict/theme-monokai';
import 'ace-builds/src-noconflict/ext-language_tools';
import { VxeUI } from 'vxe-pc-ui';
import ScriptAndParams from './ScriptAndParams.vue';
import ace from 'ace-builds';
import { View, Switch, Plus, Printer, CopyDocument, Top, Bottom, Connection, Menu, UploadFilled, Setting, Loading} from '@element-plus/icons-vue'
ace.config.set('basePath', 'https://cdn.jsdelivr.net./npm/ace-builds@' + require('ace-builds').version + '/src-noconflict/');
export default{
	setup() {
		return {
			Switch,
			Plus,
			View,
			Printer,
			Connection,
			Top,
			Bottom,
			CopyDocument,
			UploadFilled,
			Setting,
			Loading,
			Menu
		}
	},
	components: {
		VAceEditor,
		ScriptAndParams
	}, 
	data() {
	 	return {
			isCanJson: true,
			script_text: '',
		}
	},
	methods: {
		handleUpdateValue(newValue) {
			if(this.is_function){
				this.dataEdit = this.dataEdit + '\n' + '\t'  + newValue; // 更新父组件的数据
			}else{
				this.dataEdit = this.dataEdit + '\n' + newValue
			}
		},
		get_step_params(){
			if(this.is_function){
				this.dataEdit = this.dataEdit + '\n' + '\t' + 'params_name = case_params.stepResponse[0].apiResponseBody'
			}else{
				this.dataEdit = this.dataEdit + '\n' + 'params_name = case_params.stepResponse[0].apiResponseBody'
			}
		},
		get_case_params(){
			if(this.is_function){
				this.dataEdit = this.dataEdit + '\n' + '\t' + 'params_name = case_params.caseParams["这里输入变量名"]'
			}else{
				this.dataEdit = this.dataEdit + '\n' + 'params_name = case_params.caseParams["这里输入变量名"]'
				
			}
		},
		set_case_params(){
			if(this.is_function){
				this.dataEdit = this.dataEdit + '\n' + '\t' + 'case_params.caseParams["这里输入变量名"] = param_value'
			}else{
				this.dataEdit = this.dataEdit + '\n' + 'case_params.caseParams["这里输入变量名"] = param_value'
			}			
		},
		get_env_params(){
			if(this.is_function){
				this.dataEdit = this.dataEdit + '\n' + '\t' + 'params_name = case_params.envParams["这里输入变量名"]'
			}else{
				this.dataEdit = this.dataEdit + '\n' + 'params_name = case_params.envParams["这里输入变量名"]'
			}
			
		},
		setResult(){
			if(this.is_function){
				this.dataEdit = this.dataEdit + '\n' + '\t' + 'case.result = 1' + ' # 1->成功 2->失败 3->错误'
			}else{
				this.dataEdit = this.dataEdit + '\n' + 'case.result = 1' + ' # 1->成功 2->失败 3->错误'
			}
		},
		pushLog(){
			if(this.is_function){
				this.dataEdit = this.dataEdit + '\n' + '\t' + 'case_log.append({"title": formatter_log("INFO", "这里输入日志标题"), "value": "这里输入日志内容"})'
			}else{
				this.dataEdit = this.dataEdit + '\n' + 'case_log.append({"title": formatter_log("INFO", "这里输入日志标题"), "value": "这里输入日志内容"})'
			}
		},
		run_request(){
			this.dataEdit = this.dataEdit + '\n' + 'session[host].request(method=method, url=url, data=data, json=json, params=params, headers=headers)'
		},
		copy() {
		      if (VxeUI.clipboard.copy(this.dataEdit)) {
		        ElMessage({type: 'success', message: '复制成功'})
		      }
		},
		expressJson(){
			try{
				const jsobj = JSON.parse(this.dataEdit)
				this.dataEdit = JSON.stringify(jsobj)
				this.isCanJson = true
			}catch (e){
				ElMessage({type: 'error', message: 'JSON格式错误'})
			}
		},
		formatJson(){
			if(this.isCanJson){
				try{
					const jsobj = JSON.parse(this.dataEdit)
					this.dataEdit = JSON.stringify(jsobj,null,4)
					this.isCanJson = false
				}catch (e){
					ElMessage({
					  type: 'error',
					  message: 'JSON格式错误',
					})
				}
			}else{
				this.expressJson()
			}
			
		}
	},
	emits: ['update:modelValue',],
	props: {
		loadBody:{
			
		},
		apiId:{
			default: -1
		},
		modelValue:{
			type: String
		},
		readOnly: {
			default: false
		},
		isShowLoadBtn: {
			default: false
		},
		isShowBtn: {
			default: false
		},
		theme:{
			default: 'chrome'
		},
		height:{
			default: '400px'
		},
		width:{
			default: '800px'
		},
		lang: {
			default: 'json'
		},
		is_function: {
			default: true
		},
		'func_list':{
			type: Array,
			default: []
		},
		'bind_env_params':{
			type: Array,
			default: []
		},
		'case_params_data':{
			type: Array,
			default: []
		},
		'bind_case_data':{
			type: Array
		},
		'steps':{
			type: Array,
			default: []
		},
		'step_index':{
			type: Number
		}
	},
	created() {
		if (typeof this.dataEdit === "number"){
			this.dataEdit = this.dataEdit.toString()
		}else if (this.dataEdit === null){
			this.dataEdit = ''
		}
	},
	computed:{
		editOption(){
			return {
				enablesBasicAutocompletion: true,
				enableSnippets: true,
				enableLiveAutocompletion: true,
				tabSize: 4,
				fontSize: 18,
				useworker: true,
				ShowPrintMargin: false,
				enableMultiselect: true,
				showFoldwidgets: true,
				fadeFoldwidgets: true,
				wrap:true,
			}
		},
		dataEdit: {
			get(){
				return this.modelValue
			},
			set(value){
				this.$emit('update:modelValue', value)
			}
		}
	}
}
</script>
