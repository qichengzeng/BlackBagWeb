<template>
  <el-dialog v-model="exportApiVisible" title="导入Json" width="800" append-to-body='append_to_body' :show-close='show_close'>
  	<span>导入格式为{"key1": "value1", "key2": "value2"}</span>
      <v-ace-editor v-model:value='exportJson' lang='json' theme='chrome' style="height: 400px" :options='editOption'/>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="exportApiVisible = false">取消</el-button>
          <el-button @click="exportJsonFuncDoc" v-if='isApi===true'>确定</el-button>
          <el-button @click="exportJsonFunc" v-if='isApi===false'>确定</el-button>
        </div>
      </template>
  </el-dialog>
  <el-dialog v-model="loadApiVisible" title="从接口加载Json" width="500" append-to-body='append_to_body'>
      <span>从接口导入Json会覆盖已经设置好的参数值，确认执行该操作？</span>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="loadApiVisible = false">取消</el-button>
          <el-button @click="loadApi()">确定</el-button>
        </div>
      </template>
  </el-dialog>
  <FuncDynamic v-model:funcVisible='funcVisible' :edit_row='edit_row' @updateEditRow='updateEditRow'></FuncDynamic>
  <el-dialog v-model="explainVisible" title="编辑参数说明" width="500" append-to-body='append_to_body' :show-close='show_close'>
      <el-input
          v-model="edit_row.explain"
          autosize
          type="textarea"
          placeholder="请输入参数说明"
        />
      <template #footer>
        <div class="dialog-footer">
          <el-button type="primary" @click="saveExplainValue">确定</el-button>
        </div>
      </template>
  </el-dialog>
  <div>
	 <el-form-item label="JSON 根类型:" style="margin-left: 15px;">
		<el-select v-model="json_type" style='width: 200px;'>
		   <el-option v-for="value in josn_root_type" :label="value" :value="value" ></el-option>
		</el-select>
	 </el-form-item>
     <vxe-table
		  ref="tableRef"
		  header-align="center"
		  height="800"
		  :checkbox-config="{checkField: 'is_required'}"
		  :row-drag-config="{trigger: 'row', isCrossDrag: true, isSelfToChildDrag:true, isToChildDrag:true}"
		  :row-config="{height: 45, drag:true}"
		  :scroll-y="{enabled: true, gt: 0, mode: 'wheel'}"
          show-overflow
		  :tree-config="treeConfig"
          :data="tableData">
          <vxe-column field="name" title="参数名称" width="350" tree-node align="right" >
            <template #default="{ row, rowIndex }">
				<el-input v-model="row.name" placeholder="参数名称" :style="computedStyle(row)"></el-input>
            </template>
          </vxe-column>
          <vxe-column title="必含" width="80" type='checkbox'>
          </vxe-column>
		  <vxe-column title="校验类型" width="110" field='check_type'>
			  <template #header>
			  	<vxe-checkbox v-model="check_type_all" @change='headCheck' style='font-size: 1.1em' :class="{'not-fully-selected': false}"></vxe-checkbox>
				校验类型
			  </template>
			  <template #default="{ row }">
			    <vxe-checkbox v-model="row.check_type" @change='rowCheck(row)' style='font-size: 1.1em'></vxe-checkbox>
			  </template>
		  </vxe-column>
          <vxe-column field="type" title="参数类型" width="120" >
            <template #default="{ row }">
              <el-select v-model="row.type" @change='typeChange(row)'>
                <el-option v-for="value in type_list" :label="value" :value="value" ></el-option>
              </el-select>
            </template>
          </vxe-column>
		  <vxe-column field="check_method" title="校验方式" width="150">
		    <template #default="{ row, rowIndex }">
		       <el-select v-model="row.check_method">
		         <el-option v-for="value in check_method" :label="value" :value="value" ></el-option>
		       </el-select>
		    </template>
		  </vxe-column>
          <vxe-column field="value" title="预期结果" width="250" >
            <template #default="{ row }">
               <el-input v-model="row.value" >
				   <template #append>
						 <el-dropdown @command="handleCommand">
							 <el-button :icon="Menu" />
						    <template #dropdown>
						      <el-dropdown-menu>
						        <el-dropdown-item :command="{type: 'func_generate', row: row}">参数构造器</el-dropdown-item>
						        <el-dropdown-item command="bind_env_params">绑定变量</el-dropdown-item>
						      </el-dropdown-menu>
						    </template>
						  </el-dropdown>
				   </template>
			   </el-input>
            </template>
          </vxe-column>
		  <vxe-column field="explain" title="参数说明" min-width="250">
		    <template #default="{ row }">
		       <el-input style="width: 100%; box-sizing: border-box;" v-model="row.explain" placeholder="参数说明">
					 <template #append>
						<el-button :icon="EditPen" @click="setExplainValue(row)" />
					 </template>
		       </el-input>
		    </template>
		  </vxe-column>
		  <vxe-column title="操作" width="180" header-align="left">
			  <template #header>
				  <el-tooltip content="新增">
				  	<el-button :icon="Plus" size="small" @click="pushJsonParams"></el-button>
				  </el-tooltip>
				  <el-tooltip content="导入">
				  	 <el-button :icon="UploadFilled" size="small"  @click="exportApiVisible = true; this.exportJson =''"></el-button>
				  </el-tooltip>
				  <el-tooltip content="从接口加载">
				  	 <el-button v-if='isApi === false' :icon="Loading" size="small"  @click="loadApiVisible = true"></el-button>
				  </el-tooltip>
			  </template>
			  <template #default="{ row, rowIndex }">
				<el-tooltip content="新增">
					<el-button :icon="Plus" size="small" @click="addJsonParams(row)"></el-button>
				</el-tooltip>
				<el-tooltip content="新增子字段">
					<el-button :icon="Connection" size="small" @click="addSubJsonParams(row)"></el-button>
				</el-tooltip>
				<el-tooltip content="删除">
					<el-button :icon="Delete" @click="delJsonParams(row)" size="small"></el-button>
				</el-tooltip>
			  </template>
		  </vxe-column>
        </vxe-table>
  </div>
</template>

<script>
import {VAceEditor} from 'vue3-ace-editor';
import 'ace-builds/src-noconflict/snippets/json';
import 'ace-builds/src-noconflict/mode-json';
import 'ace-builds/src-noconflict/snippets/python';
import 'ace-builds/src-noconflict/mode-python';
import 'ace-builds/src-noconflict/theme-chrome';
import 'ace-builds/src-noconflict/theme-monokai';
import 'ace-builds/src-noconflict/ext-language_tools';
import ace from 'ace-builds';
import { ElMessage, ElMessageBox } from 'element-plus'
import {v4 as uuidv4} from 'uuid'
import {mapState, mapActions, mapGetters} from 'vuex'
import FuncDynamic from './FuncDynamic.vue'
import { View, Delete, Plus, EditPen, CopyDocument, Top, Bottom, Connection, Menu, UploadFilled, Setting, Loading} from '@element-plus/icons-vue'
ace.config.set('basePath', 'https://cdn.jsdelivr.net./npm/ace-builds@' + require('ace-builds').version + '/src-noconflict/');
export default {
  computed:{
  	...mapState(['projectInfo']),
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
  },
  components: {
  	FuncDynamic,
  	VAceEditor,
  },
  props: {
  	'tableData': {
  		type: Array
  	},
  	'isApi':{
  		default: true
  	},
  	'apiJson':{
  		type: Array,
  	}
  },
  setup() {
  	return {
  		Delete,
  		Plus,
  		View,
  		EditPen,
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
  data () {
    return {
	  StepType:{
	  	PlatformSystemFunction: -1,   
	  	UserCustomizeFunction: 1,     
	  	Request: 5,                  
	  	Selenium: 2,                  
	  	ComStep:3,                 
	  	UserCustomizeScript: 4
	  },
	  check_type_all: false,
	  josn_root_type: ['object', 'array'],
	  json_type: 'object',
	  controls: false,
	  getDynamicData: 'args',
	  showOverflow: true,
	  exampleVisible: false,
	  explainVisible: false,
	  funcVisible: false,
	  exportVisible: false,
	  exportApiVisible: false,
	  show_close: false,
	  //编辑参数说明和参数示例的临时变量
	  edit_row: {},
	  func_list: [],
	  func_values: [],
	  //设置动态函数时的临时变量
	  exportApiVisible: false,
	  show_close: false,
	  boolean_list: [true, false],
	  type_list: ['string', 'boolean', 'array', 'object', 'number', 'null'],
	  check_method: ['no_check', 'check_equal'],
	  treeConfig: {
		transform: true,
		rowField: 'id',
		parentField: 'parentId',
		iconOpen: 'vxe-icon-square-minus',
		iconClose: 'vxe-icon-square-plus',
		expandAll: true,
		expandRowKeys: []
	  },
	  editProps:{
	   	emitPath: true,
	   	value: 'id',
	   	label: 'name',
	  },
	  json_params:{
	  	id: 0,
	  	is_required: true, //是否必返回
		check_type: true, //是否校验类型
	  	name: '' ,//参数名称
	  	explain: '', //参数说明
	  	type: 'string',//参数类型
		check_method: 'no_check',//校验方式
	  	value: '',//预期值
	  	level: 0,
		parentId: null,
	  },
    }
  },
  methods: {
	headCheck(obj){
		if(obj.checked){
			for (let index = 0; index < this.tableData.length; index++) {
				this.tableData[index].check_type = true
			}
		}else{
			for (let index = 0; index < this.tableData.length; index++) {
				this.tableData[index].check_type = false
			}
		}
	},
	rowCheck(row){
		const chirlrenIndexs = this.findAllChildrenIndexes(this.tableData, row.id)
		if(row.check_type){
			for (let index = chirlrenIndexs.length - 1; index >= 0; index--) {
				this.tableData[chirlrenIndexs[index]].check_type = true
			}
		}else{
			for (let index = chirlrenIndexs.length - 1; index >= 0; index--) {
				this.tableData[chirlrenIndexs[index]].check_type = false
			}
		}
	},
	updateEditRow(key, value){
		this.edit_row[key] = value
	},
	handleCommand(command){
	   if(command.type === 'func_generate'){
		   this.funcVisible = true		   
		   this.edit_row = command.row
	   }
	 },
	 getInsertEvent () {
	      const $table = this.$refs.tableRef
	      if ($table) {
	        const insertRecords = $table.getInsertRecords()
	      }
	},
	typeChange(row){
		if (row.type === "object" || row.type === "array"){
			row.value = ''
		}
	},
	pushJsonParams(){
		this.json_params.id = uuidv4()
		this.json_params.level = 0
		this.json_params.parentId = null
		this.tableData.push({...this.json_params})
	},
	findAllChildrenIndexes(data, parentId, indexes = []) {
	  data.forEach((item, index) => {
	    if (item.parentId === parentId) {
	      indexes.push(index);
	      this.findAllChildrenIndexes(data, item.id, indexes);
	    }
	  });
	  return indexes;
	},
	delJsonParams(row){
		const chirlrenIndexs = this.findAllChildrenIndexes(this.tableData, row.id)
		// chirlrenIndexs.push(parentIndex)
		// chirlrenIndexs.sort((a, b) => a - b);
		for (let index = chirlrenIndexs.length - 1; index >= 0; index--) {
			this.tableData.splice(chirlrenIndexs[index], 1)
		}
		const parentIndex = this.findIndexById(this.tableData, row.id)
		this.tableData.splice(parentIndex, 1)
	},
	addJsonParams(row){
		this.json_params.id = uuidv4()
		this.json_params.level = row.level
		this.json_params.parentId = row.parentId
		const index = this.findIndexById(this.tableData, row.id)
		this.tableData.splice(index + 1, 0, {...this.json_params})
	},
	findIndexById(items, id) {
	  return items.findIndex(item => item.id === id);
	},
	async addSubJsonParams(row){
		if (row.type !=='array'){
			row.type = 'object'
		}
		const $table = this.$refs.tableRef
		this.json_params.id  = uuidv4()
		this.json_params.level = row.level + 1
		this.json_params.parentId = row.id
		const index = this.findIndexById(this.tableData, row.id)
		await this.tableData.splice(index + 1, 0, {...this.json_params})
		if ($table) {
			await $table.setTreeExpand(row, true)
		}
		
	},
	_exportJsonFunc(parentId, dataObj, level) {
	  for (const key in dataObj) {
	      const value = dataObj[key];
	      const dataType = typeof value;
		  const data = {...this.json_params}
		  data.id = uuidv4()
		  data.parentId = parentId
		  data.name = key
		  data.type = dataType
		  data.level = level
	      if (dataType === 'object' && value !== null) {
	        data.type = Array.isArray(value) ? 'array' : 'object';
			this.tableData.push(data)
	        this._exportJsonFunc(data.id, value, level + 1); // 递归处理子对象
	      } else{
	          data.value = value;
			  this.tableData.push(data)
	      }
	      
	  }
	},
	_exportJsonFuncDoc(parentId, dataObj, level) {
	  for (const key in dataObj) {
	      const value = dataObj[key];
	      const dataType = typeof value;
		  const data = {...this.json_params}
		  data.id = uuidv4()
		  data.parentId = parentId
		  data.name = key
		  data.type = dataType
		  data.level = level
	      if (dataType === 'object' && value !== null) {
	        data.type = Array.isArray(value) ? 'array' : 'object';
			if (Array.isArray(dataObj) && data.type==='object'){
				this._exportJsonFuncDoc(parentId, value, level); // 递归处理子对象
			}else{
				this.tableData.push(data)
				this._exportJsonFuncDoc(data.id, value, level + 1); // 递归处理子对象
			}
	      } else{
	          data.value = value;
			  this.tableData.push(data)
	      }
		  if(Array.isArray(dataObj)){
			  break
		  }
	      
	  }
	},
	exportJsonFunc(){
		try{
			const jsonData = JSON.parse(this.exportJson)
			this.tableData.splice(0, this.tableData.length)
			this._exportJsonFunc(null, jsonData, 0)
			this.exportApiVisible = false
		}catch (e){
			ElMessage({
			  type: 'error',
			  message: 'JSON格式错误',
			})
		}
	},
	exportJsonFuncDoc(){
		try{
			const jsonData = JSON.parse(this.exportJson)
			this.tableData.splice(0, this.tableData.length)
			this._exportJsonFuncDoc(null, jsonData, 0)
			this.exportApiVisible = false
		}catch (e){
			ElMessage({
			  type: 'error',
			  message: 'JSON格式错误',
			})
		}
	},
	computedStyle(row){
		const width = 300 - row.level * 20
		return {
			"width": width.toString() + 'px'
		}
	},
	setExplainValue(row){
		this.explainVisible = true
		this.edit_row = row
	},
	saveExplainValue(){
		this.explainVisible = false
		this.edit_row = {}
	},
	setExampleValue(row){
		this.exampleVisible = true
		this.edit_row = row
	},
	saveExampleValue(){
		this.exampleVisible = false
		this.edit_row = {}
	},
	expandAllEvent () {
	      const $table = this.$refs.tableRef
	      if ($table) {
	        $table.setAllTreeExpand(true)
	      }
	},
	async getPlantElement(){
		const response = await this.$api.getAllPlantElement({project: this.projectInfo.id})
		if (response.status === 200){
			this.loc_list = response.data.results
		}
	},
  },
  created() {
  	this.getPlantElement()
  }
}
</script>
<style scoped>
	:deep(.el-textarea__inner){
	  border: none;
	  box-shadow: none;
	}

</style>
